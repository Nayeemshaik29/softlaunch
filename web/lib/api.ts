"use client";

import { endSession, getSession, refreshSession } from "./session";
import type { Problem } from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(public status: number, public problem: Problem) {
    super(problem.detail ?? `HTTP ${status}`);
  }
  /** The daily swipe allowance ran out (match-service). NOT the gateway's anti-spam 429, which has no body. */
  get isSwipeQuota() {
    return this.status === 429 && this.problem.code === "SWIPE_QUOTA";
  }
}

interface Options {
  method?: string;
  body?: unknown;
  signal?: AbortSignal;
  auth?: boolean;
  /** "include" only for auth calls that set the refresh cookie (login/signup) */
  credentials?: RequestCredentials;
  headers?: Record<string, string>;
}

export async function api<T>(path: string, options: Options = {}, retried = false): Promise<T> {
  const { method = "GET", body, signal, auth = true, credentials = "omit" } = options;
  const headers: Record<string, string> = { ...(options.headers ?? {}) };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const session = auth ? getSession() : null;
  if (session) headers.Authorization = `Bearer ${session.token}`;

  let res!: Response;
  // 503 = the gateway had no running copy of that service (a restart or deploy): the request never reached it,
  // so it's safe to try again. Up to 3 tries over ~6 s before showing an error.
  for (let attempt = 0; ; attempt++) {
    try {
      res = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        // never wait forever: 12s, then the UI rolls back (the gateway itself gives up after 10s)
        signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12_000)]) : AbortSignal.timeout(12_000),
        credentials,
      });
    } catch (e) {
      if ((e as Error).name === "AbortError") throw e;
      if ((e as Error).name === "TimeoutError") throw new ApiError(0, { detail: "SoftLaunch is taking too long. Try again." });
      throw new ApiError(0, { detail: "Can't reach SoftLaunch. Check your connection." });
    }
    if (res.status !== 503 || attempt >= 2) break;
    const reason = await res.clone().json().then((p: Problem) => p.detail, () => undefined);
    if (reason) break; // the service itself answered (e.g. "payments are unavailable"): retrying won't help
    await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
  }

  if (res.status === 401 && auth && session) {
    // access token expired early or was revoked: try ONE refresh, then repeat the request
    if (!retried) {
      const renewed = await refreshSession();
      if (renewed && renewed.token !== session.token) return api<T>(path, options, true);
    }
    endSession(); // still 401: back to login
  }
  if (!res.ok) {
    let problem: Problem = {};
    try {
      problem = await res.json();
    } catch {
      /* empty body (e.g. gateway 401/429) */
    }
    if (res.status === 503 && !problem.detail) problem.detail = "SoftLaunch is updating right now. Try again in a minute.";
    throw new ApiError(res.status, problem);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
