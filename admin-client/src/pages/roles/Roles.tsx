import { useEffect, useState } from "react";
import { Link } from "react-router";
import { deleteRole, getRoles } from "../../api/roles";
import type { Role } from "../../types/role";

export default function Roles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getRoles()
      .then(setRoles)
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleDelete(role: Role) {
    if (!window.confirm(`Delete "${role.title}" at ${role.organization}? It will be removed from your live site.`)) {
      return;
    }

    try {
      await deleteRole(role.id);
      setRoles(current => current.filter(r => r.id !== role.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  if (isLoading) {
    return <p className="text-zinc-400">Loading experience...</p>;
  }

  return (
    <section>
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Experience</h2>
        <Link to="/roles/new" className="rounded bg-zinc-100 px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-300">New role</Link>
      </div>

      {error && <p className="mt-4 rounded border border-red-900 bg-red-950 p-3 text-red-300">{error}</p>}

      <ul className="mt-6 divide-y divide-zinc-800 rounded border border-zinc-800">
        {roles.map(role => (
          <li key={role.id} className="flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{role.order}. {role.title}</p>
              <p className="text-sm text-zinc-400">{role.organization} · {role.start}–{role.end}</p>
            </div>
            <div className="flex gap-2">
              <Link to={`/roles/${role.id}`} className="rounded border border-zinc-700 px-3 py-1 hover:bg-zinc-800">Edit</Link>
              <button type="button" onClick={() => handleDelete(role)} className="rounded border border-red-900 px-3 py-1 text-red-400 hover:bg-red-950">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}