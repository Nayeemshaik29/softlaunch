"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Chip } from "@/components/onboarding/parts";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, ApiError } from "@/lib/api";
import { INTENTS, LANGUAGES, SEXUALITIES } from "@/lib/intents";
import { myProfile } from "@/lib/me";

interface Details { lookingFor: string[]; heightCm: number | null; languages: string[]; sexuality: string | null; couple: boolean }

const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

/** The facts other people's filters look at. Everything but "looking for" is optional. */
export default function DetailsPage() {
  const router = useRouter();
  const [d, setD] = useState<Details | null>(null);
  const [height, setHeight] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const put = (change: Partial<Details>) => setD((x) => (x ? { ...x, ...change } : x));

  useEffect(() => {
    void myProfile(true).then((p) => {
      if (!p) return setError("Couldn't load your details. Go back and try again.");
      setD({ lookingFor: p.lookingFor ?? [], heightCm: p.heightCm, languages: p.languages ?? [], sexuality: p.sexuality, couple: p.couple });
      setHeight(p.heightCm ? String(p.heightCm) : "");
    });
  }, []);

  async function save() {
    if (!d) return;
    const cm = height.trim() ? Number(height) : null;
    if (!d.lookingFor.length) return setError("Choose what you're looking for.");
    if (cm !== null && (!Number.isInteger(cm) || cm < 120 || cm > 230)) return setError("Height should be between 120 and 230 cm.");
    setBusy(true);
    setError(null);
    try {
      await api("/api/users/me/profile/details", { method: "PUT", body: { ...d, heightCm: cm } });
      await myProfile(true);
      router.back();
    } catch (e) {
      setError((e as ApiError).message);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl pb-24">
      <h1 className="font-display text-2xl">My details</h1>
      <p className="mt-2 text-muted">These show on your profile and help the right people find you.</p>
      {!d ? (
        error ? <p role="alert" className="mt-8 text-danger">{error}</p>
          : <div className="mt-8 flex flex-col gap-4"><Skeleton className="h-28" /><Skeleton className="h-20" /><Skeleton className="h-28" /></div>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-8 rounded-lg border border-line bg-surface p-5 sm:p-6">
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium">Looking for <span className="text-muted">(up to 3)</span></legend>
              <div className="flex flex-wrap gap-2">
                {INTENTS.map((i) => <Chip key={i.v} emoji={i.emoji} selected={d.lookingFor.includes(i.v)} disabled={d.lookingFor.length >= 3} onClick={() => put({ lookingFor: flip(d.lookingFor, i.v) })}>{i.label}</Chip>)}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Here as</legend>
              <div className="flex flex-wrap gap-2">
                <Chip selected={!d.couple} onClick={() => put({ couple: false })}>Just me</Chip>
                <Chip selected={d.couple} emoji="👩‍❤️‍👨" onClick={() => put({ couple: true })}>A couple</Chip>
              </div>
              {d.couple && <p className="mt-2 text-sm text-muted">Both of you must be 18 or older and know about this profile.</p>}
            </fieldset>
            <label className="block">
              <span className="text-sm font-medium">Height in cm <span className="text-muted">(optional)</span></span>
              <input inputMode="numeric" maxLength={3} value={height} onChange={(e) => setHeight(e.target.value.replace(/\D/g, ""))} placeholder="170"
                className="mt-2 block h-12 w-32 rounded-md border border-line bg-bg px-4 text-base" />
            </label>
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium">I speak <span className="text-muted">(up to 5)</span></legend>
              <div className="flex flex-wrap gap-2">
                {[...new Set([...LANGUAGES, ...d.languages])].map((l) => <Chip key={l} selected={d.languages.includes(l)} disabled={d.languages.length >= 5} onClick={() => put({ languages: flip(d.languages, l) })}>{l}</Chip>)}
              </div>
            </fieldset>
            <fieldset className="min-w-0">
              <legend className="mb-2 text-sm font-medium">Orientation <span className="text-muted">(optional)</span></legend>
              <p className="mb-2 text-sm text-muted">If you pick one, it shows on your profile and people can filter by it. Tap it again to remove it.</p>
              <div className="flex flex-wrap gap-2">
                {SEXUALITIES.map((s) => <Chip key={s.v} selected={d.sexuality === s.v} onClick={() => put({ sexuality: d.sexuality === s.v ? null : s.v })}>{s.label}</Chip>)}
              </div>
            </fieldset>
          </div>
          <div className="fixed inset-x-0 bottom-16 z-30 border-t-2 border-surface-2 bg-bg/90 px-4 py-3 backdrop-blur md:bottom-0">
            <div className="mx-auto flex max-w-xl flex-wrap items-center justify-end gap-x-3 gap-y-1">
              {error && <p role="alert" className="mr-auto text-sm text-danger">{error}</p>}
              <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
              <Button onClick={() => void save()} disabled={busy}>{busy ? "Saving…" : "Save details"}</Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
