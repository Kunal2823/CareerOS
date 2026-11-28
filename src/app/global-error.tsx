"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ background: "#0A0B0D", color: "#E8EAED", fontFamily: "system-ui, sans-serif", padding: 32 }}>
        <h1>Something went wrong.</h1>
        <p>Nothing you saved was changed. Reload the page to try again.</p>
        <button type="button" onClick={reset} style={{ marginTop: 16, padding: "8px 16px", borderRadius: 6, background: "#E8A33D", color: "#1A1203", border: 0 }}>
          Try again
        </button>
      </body>
    </html>
  );
}
