export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <p className="label">Loading your evidence and recomputing</p>
      <div className="h-8 w-1/3 rounded-[6px] bg-raised" />
      <div className="h-40 rounded-[6px] bg-raised" />
      <div className="h-40 rounded-[6px] bg-raised" />
    </div>
  );
}
