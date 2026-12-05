import Link from "next/link";
import { ADVICE } from "@/lib/advice";
import { statusLabel } from "@/lib/marks";

export function Logo() {
  return (
    <Link href="/" className="brand-lock">
      <svg className="bottle-mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect x="12" y="2" width="8" height="6" rx="2" fill="currentColor" />
        <rect x="7" y="10" width="18" height="18" rx="6" fill="currentColor" />
        <rect x="11" y="15" width="10" height="4" rx="2" fill="white" opacity="0.55" />
      </svg>
      Bottle List
    </Link>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="intro">
      <p className="kicker">{kicker}</p>
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (error === "confirm") return <p className="note-bad" role="alert">Tick the confirm box before removing a row.</p>;
  if (error === "self") return <p className="note-bad" role="alert">You cannot delete the account you are signed in with.</p>;
  if (error === "last-admin") return <p className="note-bad" role="alert">Keep at least one admin account.</p>;
  if (error === "description") return <p className="note-bad" role="alert">Write a longer role description.</p>;
  if (error === "email") return <p className="note-bad" role="alert">Enter a valid support email.</p>;
  if (error === "person") return <p className="note-bad" role="alert">Choose an active person.</p>;
  if (error === "fields") return <p className="note-bad" role="alert">Check the required fields.</p>;
  if (error === "day") return <p className="note-bad" role="alert">Choose a real day. Closing a day from the shelf only accepts today or an earlier day.</p>;
  if (error === "mark") return <p className="note-bad" role="alert">Choose taken or skipped, and a day that is today or earlier.</p>;
  if (error === "bottle") return <p className="note-bad" role="alert">That bottle is not on a shelf you can mark.</p>;
  if (saved === "queued") return <p className="note-ok" role="status">That day is already waiting in the queue.</p>;
  if (saved) return <p className="note-ok" role="status">Saved.{saved !== "1" ? ` ${saved}` : ""}</p>;
  return null;
}

export function StatusPill({ status }: { status: string }) {
  const kind = status === "taken" || status === "skipped" ? status : "open";
  return <span className={`pill pill-${kind}`}>{statusLabel(status)}</span>;
}

export function AdviceLine() {
  return (
    <aside className="advice" role="note">
      <p>
        <strong>{ADVICE}</strong>
      </p>
    </aside>
  );
}
