import Link from "next/link";

export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 64 64">
      <rect width="64" height="64" rx="12" fill="#171A1F" />
      <path d="M38 17H21a7 7 0 0 0-7 7v16a7 7 0 0 0 7 7h17" fill="none" stroke="#E8A33D" strokeWidth="7" />
      <rect x="43" y="28" width="7" height="22.5" fill="#E8A33D" />
      <rect x="43" y="13.5" width="7" height="10" fill="#E8A33D" fillOpacity="0.35" />
    </svg>
  );
}

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex min-h-9 items-center gap-2 rounded-[6px] font-semibold tracking-tight">
      <Mark />
      <span>CareerOS</span>
    </Link>
  );
}
