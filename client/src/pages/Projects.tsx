import ProjectCard from "../components/ProjectCard";
import { useApi } from "../hooks/useApi";
import type { Project } from "../types/project";
import WakingNotice from "../components/WakingNotice";

function ProjectCardSkeleton() {
  return <div className="h-72 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-950" />;
}

export default function Projects() {
  const { data: projects, loading, slow, error } = useApi<Project[]>("/api/projects");

  return (
    <>
      <header className="max-w-2xl">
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