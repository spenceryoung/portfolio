import { useEffect, useState } from "react";
import { Link } from "react-router";
import { deleteSkill, getSkills } from "../../api/skills";
import type { Skill } from "../../types/skill";

export default function Skills() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getSkills()
      .then(setSkills)
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleDelete(skill: Skill) {
    const linkedFrom = skills.filter(s => s.connectsTo?.includes(skill.name)).map(s => s.name);
    const warning = linkedFrom.length > 0 ? `\n\nThese skills still connect to it: ${linkedFrom.join(", ")}. Update them afterward.` : "";

    if (!window.confirm(`Delete "${skill.name}"? It will be removed from your live site.${warning}`)) {
      return;
    }

    try {
      await deleteSkill(skill.id);
      setSkills(current => current.filter(s => s.id !== skill.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (isLoading) {
    return <p className="text-zinc-400">Loading skills...</p>;
  }

  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Skills</h2>
        <Link to="/skills/new" className="rounded bg-zinc-100 px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-300">New skill</Link>
      </div>

      {error && <p className="mt-4 rounded border border-red-900 bg-red-950 p-3 text-red-300">{error}</p>}

      <ul className="mt-6 divide-y divide-zinc-800 rounded border border-zinc-800">
        {skills.map(skill => (
          <li key={skill.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{skill.name}</p>
              <p className="text-sm text-zinc-400">{skill.group} · position ({skill.x}, {skill.y})</p>
            </div>
            <div className="flex gap-2">
              <Link to={`/skills/${skill.id}`} className="rounded border border-zinc-700 px-3 py-1 hover:bg-zinc-800">Edit</Link>
              <button type="button" onClick={() => handleDelete(skill)} aria-label={`Delete ${skill.name}`} className="rounded border border-red-900 px-3 py-1 text-red-400 hover:bg-red-950">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}