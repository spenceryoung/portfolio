import { useEffect, useState } from "react";
import { Link } from "react-router";
import { deleteProject, getProjects } from "../../api/projects";
import type { Project } from "../../types/project";

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete "${project.title}"? It will be removed from your live site.`)) {
      return;
    }

    try {
      await deleteProject(project.slug);
      setProjects(current => current.filter(p => p.slug !== project.slug));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (isLoading) {
    return <p className="text-zinc-400">Loading projects...</p>;
  }

  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Projects</h2>
        <Link to="/projects/new" className="rounded bg-zinc-100 px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-300">New project</Link>
      </div>

      {error && <p className="mt-4 rounded border border-red-900 bg-red-950 p-3 text-red-300">{error}</p>}

      <ul className="mt-6 divide-y divide-zinc-800 rounded border border-zinc-800">
        {projects.map(project => (
          <li key={project.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{project.order}. {project.title}</p>
              <p className="text-sm text-zinc-400">{project.slug}</p>
            </div>
            <div className="flex gap-2">
              <Link to={`/projects/${project.slug}`} className="rounded border border-zinc-700 px-3 py-1 hover:bg-zinc-800">Edit</Link>
              <button type="button" onClick={() => handleDelete(project)} className="rounded border border-red-900 px-3 py-1 text-red-400 hover:bg-red-950">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}