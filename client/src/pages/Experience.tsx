import { Link } from "react-router";
import type { Role } from "../types/role";
import { useApi } from "../hooks/useApi";
import type { Project } from "../types/project";
import WakingNotice from "../components/WakingNotice";

export default function Experience() {
  const { data: projects } = useApi<Project[]>("/api/projects");
  const { data: roles, loading, slow, error } = useApi<Role[]>("/api/experience");

  return (
    <div>
      <header>
        <h1 className="mt-2 text-4xl font-bold">The trail so far</h1>
        <p className="mt-4 text-zinc-400">More than 10 years of building software, most recently as a remote engineer and team lead.</p>
      </header>
      {slow && (
        <div className="mt-12">
          <WakingNotice />
        </div>
      )}

      {loading && <ExperienceSkeleton />}

      {error && (
        <p className="mt-12 rounded-xl border border-red-400/30 bg-red-400/5 p-6 text-zinc-300">Couldn't load experience right now. Please try again in a moment.</p>
      )}

      {roles && (
        <ol className="relative mt-12">
          {/* The dashed trail line behind the markers */}
          <div className="absolute bottom-0 left-4.75 top-2 border-l-2 border-dashed border-zinc-700" aria-hidden="true" />

          {/* Summit: what's next */}
          <li className="relative flex gap-6 pb-12">
            <TrailMarker highlight />
            <div className="pt-1.5">
              <p className="font-mono text-sm text-amber-300">Next stop</p>
              <p className="mt-1 text-zinc-300">A fully remote role on a new team.</p>
            </div>
          </li>

          {roles.map((role) => (
            <li key={role.id} className="relative flex gap-6 pb-14 last:pb-0">
              <TrailMarker />

              <div className="min-w-0 flex-1">
                <p className="font-mono text-sm text-zinc-500">
                  {role.start === role.end ? role.start : `${role.start} – ${role.end}`}
                </p>
                <h2 className="mt-1 text-2xl font-semibold">{role.title}</h2>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-zinc-400">
                  {role.organization} · {role.location}
                  {role.remote && <span className="rounded-md border border-emerald-400/40 px-2 py-0.5 text-xs font-medium text-emerald-300">Remote</span>}
                </p>

                <ul className="mt-5 space-y-3 text-zinc-300">
                  {role.highlights.map((h) => (
                    <li key={h} className="flex gap-3">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" aria-hidden="true" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {role.tech.map((t) => (
                    <li key={t} className="rounded-full bg-zinc-800 px-3 py-1 font-mono text-xs text-zinc-300">
                      {t}
                    </li>
                  ))}
                </ul>

                {role.projectSlugs && (
                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                    {role.projectSlugs.map((slug) => {
                      const project = projects?.find((p) => p.slug === slug);
                      return (
                        <Link key={slug} to={`/projects/${slug}`} className="text-sky-400 hover:text-sky-300">
                          {project ? `${project.title} case study →` : "Case study →"}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function TrailMarker({ highlight = false }: { highlight?: boolean }) {
  return (
    <div className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 bg-zinc-950 ${highlight ? "border-amber-300" : "border-sky-400"}`}>
      <svg viewBox="0 0 20 20" className={`h-4 w-4 ${highlight ? "fill-amber-300" : "fill-sky-400"}`} aria-hidden="true">
        {highlight ? <path d="M5 2 L5 18 M5 3 L15 6 L5 9 Z" stroke="currentColor" strokeWidth="1.5" /> : <path d="M2 16 L8 6 L11 11 L13 8 L18 16 Z" />}
      </svg>
    </div>
  );
}

function ExperienceSkeleton() {
  return (
    <div className="mt-12 rounded-2xl bg-zinc-950 p-6 motion-safe:animate-pulse sm:p-8" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <div key={n} className="flex gap-6 pb-14 last:pb-0">
          {/* Trail marker */}
          <div className="size-10 shrink-0 rounded-full bg-zinc-800" />

          <div className="min-w-0 flex-1">
            {/* Dates, title, and organization */}
            <div className="h-4 w-28 rounded bg-zinc-800" />
            <div className="mt-3 h-6 w-56 max-w-full rounded bg-zinc-800" />
            <div className="mt-3 h-4 w-72 max-w-full rounded bg-zinc-800" />

            {/* Highlights */}
            <div className="mt-6 space-y-4">
              <div className="h-4 rounded bg-zinc-800" />
              <div className="h-4 w-11/12 rounded bg-zinc-800" />
              <div className="h-4 w-4/5 rounded bg-zinc-800" />
            </div>

            {/* Tech tags */}
            <div className="mt-6 flex flex-wrap gap-2">
              <div className="h-6 w-12 rounded-full bg-zinc-800" />
              <div className="h-6 w-24 rounded-full bg-zinc-800" />
              <div className="h-6 w-20 rounded-full bg-zinc-800" />
              <div className="h-6 w-16 rounded-full bg-zinc-800" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}