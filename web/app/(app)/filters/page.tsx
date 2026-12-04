"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Chip, Choice } from "@/components/onboarding/parts";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { api, ApiError } from "@/lib/api";
import { desireInfo } from "@/lib/desires";
import { INTENT_FILTERS, LANGUAGES, SEXUALITIES } from "@/lib/intents";
import { myProfile } from "@/lib/me";
import type { Desires, DiscoverFilters, Gender, MyProfile } from "@/lib/types";

const SHOW: { v: Gender; label: string }[] = [
  { v: "WOMAN", label: "Women" },
  { v: "MAN", label: "Men" },
  { v: "NON_BINARY", label: "Non-binary people" },
];
const H_MIN = 120;
const H_MAX = 230;

/** Range input styled with tokens; 48px tall hit area. Scrolling the page with a finger on a slider must not move it. */
function Range(props: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; suffix?: string }) {
  const before = useRef(props.value);
  return (
    <label className="block">
      <span className="flex justify-between text-sm">
        <span className="font-medium">{props.label}</span>
        <span className="tabular text-muted">{props.value}{props.suffix ?? ""}</span>
      </span>
      <input type="range" min={props.min} max={props.max} value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        onPointerDown={() => (before.current = props.value)}
        onPointerCancel={() => props.onChange(before.current)}   // the browser took the touch over to scroll: put it back
        className="mt-2 h-12 w-full touch-pan-y cursor-pointer accent-[var(--accent)]" />
    </label>
  );
}

function Group({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-medium">{title}</legend>
      {hint && <p className="mb-2 text-sm text-muted">{hint}</p>}
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

const flip = (list: string[] | null | undefined, v: string) => (list?.includes(v) ? list.filter((x) => x !== v) : [...(list ?? []), v]);

export default function FiltersPage() {
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [ageMin, setAgeMin] = useState(21);
  const [ageMax, setAgeMax] = useState(40);
  const [distance, setDistance] = useState(25);
  const [show, setShow] = useState<Gender[]>([]);
  const [f, setF] = useState<DiscoverFilters>({});
  const [mine, setMine] = useState<string[]>([]); // my own desires: the only ones I may filter by
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const put = (change: DiscoverFilters) => setF((x) => ({ ...x, ...change }));

  useEffect(() => {
    void Promise.all([myProfile(true), api<Desires>("/api/users/me/profile/desires").catch(() => null)]).then(([p, d]: [MyProfile | null, Desires | null]) => {
      const picked = d ? [...d.into, ...d.openTo] : [];
      setMine(picked);
      if (p) {
        setAgeMin(p.ageMin ?? 18);
        setAgeMax(p.ageMax ?? 60);
        setDistance(Math.min(100, p.maxDistanceKm ?? 25));
        setShow(p.interestedIn ?? []);
        // a desire I un-picked since can't stay in the filter: it would silently hide everyone
        setF({ ...p.filters, desires: (p.filters?.desires ?? []).filter((x) => !d || picked.includes(x)) });
      }
      setLoaded(true);
    });
  }, []);

  async function save() {
    if (!show.length) return setError("Choose who you'd like to see.");
    setBusy(true);
    setError(null);
    const lo = f.heightMin ?? H_MIN, hi = f.heightMax ?? H_MAX;
    const min = Math.min(lo, hi), max = Math.max(lo, hi);
    try {
      await api("/api/users/me/profile/preferences", {
        method: "PUT",
        body: {
          ageMin: Math.min(ageMin, ageMax), ageMax: Math.max(ageMin, ageMax), maxDistanceKm: distance, interestedIn: show,
          filters: { ...f, heightMin: min > H_MIN ? min : null, heightMax: max < H_MAX ? max : null },   // full range = no filter
        },
      });
      await myProfile(true);
      router.push("/swipe?refresh=1");
    } catch (e) {
      setError((e as ApiError).message);
      setBusy(false);
    }
  }

  const toggles: { k: "onlineOnly" | "newOnly" | "withPhotos" | "verifiedOnly"; label: string; emoji: string }[] = [
    { k: "onlineOnly", label: "Online now", emoji: "🟢" }, { k: "newOnly", label: "New here", emoji: "🐣" },
    { k: "withPhotos", label: "Has photos", emoji: "📸" }, { k: "verifiedOnly", label: "Verified", emoji: "✅" },
  ];

  return (
    <div className="mx-auto max-w-xl pb-24">
      <h1 className="font-display text-2xl">Filters</h1>
      <p className="mt-2 text-muted">Who shows up in your deck. They only see you if you also fit what they&rsquo;re looking for.</p>
      {!loaded ? (
        <div className="mt-8 flex flex-col gap-4"><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-28" /></div>
      ) : (
        <>
          <div className="mt-8 flex flex-col gap-8 rounded-lg border border-line bg-surface p-5 sm:p-6">
            <div>
              <Group title="Where">
                <Chip emoji="📍" selected={!f.anywhere} onClick={() => put({ anywhere: false })}>Near me</Chip>
                <Chip emoji="🌍" selected={!!f.anywhere} onClick={() => put({ anywhere: true })}>Anywhere</Chip>
              </Group>
              {!f.anywhere && <div className="mt-4"><Range label="Distance" value={distance} min={1} max={100} onChange={setDistance} suffix=" km" /></div>}
            </div>

            <Group title="Only show people who are">
              {toggles.map((t) => <Chip key={t.k} emoji={t.emoji} selected={!!f[t.k]} onClick={() => put({ [t.k]: !f[t.k] })}>{t.label}</Chip>)}
            </Group>

            <Group title="Looking for">
              {INTENT_FILTERS.map((i) => {
                const on = !!f.lookingFor?.includes(i.covers[0]);
                return (
                  <Chip key={i.label} emoji={i.emoji} selected={on}
                    onClick={() => put({ lookingFor: on ? f.lookingFor!.filter((x) => !i.covers.includes(x)) : [...(f.lookingFor ?? []), ...i.covers] })}>
                    {i.label}
                  </Chip>
                );
              })}
            </Group>

            <Group title="Turn-ons" hint={mine.length
              ? "You can filter by the ones you picked yourself. That keeps everyone's desires private."
              : <>Pick your own <Link href="/desires" className="text-accent underline">desires</Link> first, then filter by the ones you share.</>}>
              {mine.map((id) => {
                const d = desireInfo(id);
                return <Chip key={id} emoji={d?.emoji} selected={!!f.desires?.includes(id)} disabled={(f.desires?.length ?? 0) >= 10} onClick={() => put({ desires: flip(f.desires, id) })}>{d?.label ?? id}</Chip>;
              })}
            </Group>

            <fieldset>
              <legend className="mb-2 text-sm font-medium">Show me</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {SHOW.map((g) => (
                  <Choice key={g.v} role="checkbox" selected={show.includes(g.v)}
                    onClick={() => setShow((s) => (s.includes(g.v) ? s.filter((x) => x !== g.v) : [...s, g.v]))}>
                    {g.label}
                  </Choice>
                ))}
              </div>
            </fieldset>

            <Group title="Couples">
              <Chip selected={!f.couples} onClick={() => put({ couples: null })}>Everyone</Chip>
              <Chip selected={f.couples === "ONLY"} emoji="👩‍❤️‍👨" onClick={() => put({ couples: "ONLY" })}>Couples only</Chip>
              <Chip selected={f.couples === "HIDE"} onClick={() => put({ couples: "HIDE" })}>Singles only</Chip>
            </Group>

            <div>
              <p className="mb-2 text-sm font-medium">Age <span className="tabular text-muted">{Math.min(ageMin, ageMax)}–{Math.max(ageMin, ageMax)}</span></p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Range label="From" value={ageMin} min={18} max={100} onChange={setAgeMin} />
                <Range label="To" value={ageMax} min={18} max={100} onChange={setAgeMax} />
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium">Height</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Range label="From" value={f.heightMin ?? H_MIN} min={H_MIN} max={H_MAX} onChange={(v) => put({ heightMin: v })} suffix=" cm" />
                <Range label="To" value={f.heightMax ?? H_MAX} min={H_MIN} max={H_MAX} onChange={(v) => put({ heightMax: v })} suffix=" cm" />
              </div>
            </div>

            <Group title="Speaks any of">
              {LANGUAGES.map((l) => <Chip key={l} selected={!!f.languages?.includes(l)} disabled={(f.languages?.length ?? 0) >= 10} onClick={() => put({ languages: flip(f.languages, l) })}>{l}</Chip>)}
            </Group>

            <Group title="Orientation">
              {SEXUALITIES.map((s) => <Chip key={s.v} selected={!!f.sexualities?.includes(s.v)} onClick={() => put({ sexualities: flip(f.sexualities, s.v) })}>{s.label}</Chip>)}
            </Group>

            <p className="text-sm text-muted">
              Height, languages and orientation only find people who filled them in. <Link href="/details" className="text-accent underline">Add yours</Link> so others can find you.
            </p>
            <button type="button" onClick={() => setF({})} className="min-h-12 self-start text-sm font-medium text-muted underline hover:text-text">Clear extra filters</button>
          </div>

          <div className="fixed inset-x-0 bottom-16 z-30 border-t-2 border-surface-2 bg-bg/90 px-4 py-3 backdrop-blur md:bottom-0">
            <div className="mx-auto flex max-w-xl flex-wrap items-center justify-end gap-x-3 gap-y-1">
              {error && <p role="alert" className="mr-auto text-sm text-danger">{error}</p>}
              <Button variant="ghost" onClick={() => router.back()}>Cancel</Button>
              <Button onClick={() => void save()} disabled={busy}>{busy ? "Saving…" : "Show people"}</Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
