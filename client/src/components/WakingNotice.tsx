export default function WakingNotice() {
  return (
    <div role="status" className="flex items-center gap-3 rounded-xl bg-sky-400/5 px-5 py-4 text-sm text-zinc-300">
      <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75 motion-safe:animate-ping" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sky-400" />
      </span>
      <p>
        Waking up the API. It runs on a free server that sleeps when no one's visiting, so the first load can take up to a minute.
      </p>
    </div>
  );
}