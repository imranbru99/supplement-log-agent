"use client";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f3fbf6", color: "#143028", padding: "2rem" }}>
        <h1>Bottle List needs a moment</h1>
        <p>The page failed before it could render. Ask your clinician or pharmacist before changing this list.</p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
