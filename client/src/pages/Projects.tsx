import ProjectCard from "../components/ProjectCard";
import { useApi } from "../hooks/useApi";
import type { Project } from "../types/project";
import WakingNotice from "../components/WakingNotice";

function ProjectCardSkeleton() {
  return (
    <div className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-950 p-6 motion-safe:animate-pulse" aria-hidden="true">
      {/* Title and role */}
      <div className="h-6 w-40 rounded bg-zinc-800" />
      <div className="mt-3 h-3 w-24 rounded bg-zinc-800" />

      {/* Summary */}
      <div className="mt-5 flex-1 space-y-3">
        <div className="h-4 rounded bg-zinc-800" />
        <div className="h-4 rounded bg-zinc-800" />
        <div className="h-4 rounded bg-zinc-800" />
        <div className="h-4 w-2/3 rounded bg-zinc-800" />
      </div>

      {/* Tech tags */}
      <div className="mt-6 flex flex-wrap gap-2">
        <div className="h-6 w-16 rounded-full bg-zinc-800" />
        <div className="h-6 w-24 rounded-full bg-zinc-800" />
        <div className="h-6 w-20 rounded-full bg-zinc-800" />
        <div className="h-6 w-14 rounded-full bg-zinc-800" />
      </div>

      {/* Links */}
      <div className="mt-6 flex gap-4">
        <div className="h-4 w-16 rounded bg-zinc-800" />
        <div className="h-4 w-14 rounded bg-zinc-800" />
      </div>
    </div>
  );
}

export default function Projects() {
  const { data: projects, loading, slow, error } = useApi<Project[]>("/api/projects");

  return (
    <>
      <header>
        <h1 className="mt-2 text-4xl font-bold">Projects</h1>
        <p className="mt-4 text-zinc-400">Much of my professional work lives behind company logins, so some of these are written up as case studies instead of linked.</p>
      </header>

      {error && (
        <p className="mt-12 rounded-xl border border-red-400/30 bg-red-400/5 p-6 text-zinc-300">Couldn't load projects right now. Please try again in a moment.</p>
      )}
      {slow && (
        <div className="mt-12">
          <WakingNotice />
        </div>
      )}
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {loading && [1, 2, 3, 4, 5, 6].map((n) => <ProjectCardSkeleton key={n} />)}
        {projects?.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </>
  );
}