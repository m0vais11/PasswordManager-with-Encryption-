export function CredentialCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/60 p-4 space-y-3 animate-pulse">
      <div className="flex items-center gap-3">
        <div className="size-10 rounded-lg bg-slate-700" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-32 rounded bg-slate-700" />
          <div className="h-3 w-24 rounded bg-slate-700/70" />
        </div>
      </div>
      <div className="h-3 w-20 rounded bg-slate-700/50" />
      <div className="flex gap-2">
        <div className="h-5 w-12 rounded-full bg-slate-700/50" />
        <div className="h-5 w-16 rounded-full bg-slate-700/50" />
      </div>
    </div>
  );
}
