import { useEffect, useState } from "react";
import { Link } from "react-router";
import { deleteProject, getProjects, saveProjectOrder } from "../../api/projects";
import type { Project } from "../../types/project";

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [savedProjects, setSavedProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasOrderChanges = projects.some((project, index) => project.slug !== savedProjects[index]?.slug);

  useEffect(() => {
    getProjects()
      .then(loaded => {
        setProjects(loaded);
        setSavedProjects(loaded);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  function moveProject(index: number, offset: -1 | 1) {
    setProjects(current => {
      const next = [...current];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      return next;
    });
  }

  async function handleSaveOrder() {
    setIsSavingOrder(true);
    setError(null);

    try {
      await saveProjectOrder(projects.map(p => p.slug));
      const renumbered = projects.map((project, index) => ({ ...project, order: index + 1 }));
      setProjects(renumbered);
      setSavedProjects(renumbered);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Saving the order failed");
    } finally {
      setIsSavingOrder(false);
    }
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete "${project.title}"? It will be removed from your live site.`)) {
      return;
    }

    try {
      await deleteProject(project.slug);
      setProjects(current => current.filter(p => p.slug !== project.slug));
      setSavedProjects(current => current.filter(p => p.slug !== project.slug));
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

      {hasOrderChanges && (
        <div className="mt-4 flex items-center justify-between rounded border border-amber-900 bg-amber-950 p-3">
          <p className="text-sm text-amber-300">The order has changed. Save it to update your live site.</p>
          <div className="flex gap-2">
            <button type="button" onClick={handleSaveOrder} disabled={isSavingOrder} className="rounded bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-900 hover:bg-zinc-300 disabled:opacity-50">{isSavingOrder ? "Saving..." : "Save order"}</button>
            <button type="button" onClick={() => setProjects(savedProjects)} disabled={isSavingOrder} className="rounded border border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-800">Cancel</button>
          </div>
        </div>
      )}

      <ul className="mt-6 divide-y divide-zinc-800 rounded border border-zinc-800">
        {projects.map((project, index) => (
          <li key={project.id} className="flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <button type="button" onClick={() => moveProject(index, -1)} disabled={index === 0} aria-label={`Move ${project.title} up`} className="px-2 text-zinc-400 hover:text-zinc-100 disabled:opacity-30">↑</button>
                <button type="button" onClick={() => moveProject(index, 1)} disabled={index === projects.length - 1} aria-label={`Move ${project.title} down`} className="px-2 text-zinc-400 hover:text-zinc-100 disabled:opacity-30">↓</button>
              </div>
              <div>
                <p className="font-medium">{index + 1}. {project.title}</p>
                <p className="text-sm text-zinc-400">{project.slug}</p>
              </div>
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