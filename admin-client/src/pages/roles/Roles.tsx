import { Link } from "react-router";
import { deleteRole, getRoles, saveRoleOrder } from "../../api/roles";
import { useOrderedList } from "../../hooks/useOrderedList";
import type { Role } from "../../types/role";

export default function Roles() {
  const { items: roles, isLoading, error, hasOrderChanges, isSavingOrder, moveItem, saveItemOrder, cancelOrderChanges, removeItem } = useOrderedList({
    load: getRoles,
    remove: deleteRole,
    saveOrder: saveRoleOrder,
    getId: role => role.id
  });

  async function handleDelete(role: Role) {
    if (!window.confirm(`Delete "${role.title}" at ${role.organization}? It will be removed from your live site.`)) {
      return;
    }

    await removeItem(role);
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

      {hasOrderChanges && (
        <div className="mt-4 flex items-center justify-between rounded border border-amber-900 bg-amber-950 p-3">
          <p className="text-sm text-amber-300">The order has changed. Save it to update your live site.</p>
          <div className="flex gap-2">
            <button type="button" onClick={saveItemOrder} disabled={isSavingOrder} className="rounded bg-zinc-100 px-3 py-1 text-sm font-medium text-zinc-900 hover:bg-zinc-300 disabled:opacity-50">{isSavingOrder ? "Saving..." : "Save order"}</button>
            <button type="button" onClick={cancelOrderChanges} disabled={isSavingOrder} className="rounded border border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-800">Cancel</button>
          </div>
        </div>
      )}

      <ul className="mt-6 divide-y divide-zinc-800 rounded border border-zinc-800">
        {roles.map((role, index) => (
          <li key={role.id} className="flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-4">
              <div className="flex flex-col">
                <button type="button" onClick={() => moveItem(index, -1)} disabled={index === 0} aria-label={`Move ${role.title} at ${role.organization} up`} className="px-2 text-zinc-400 hover:text-zinc-100 disabled:opacity-30">↑</button>
                <button type="button" onClick={() => moveItem(index, 1)} disabled={index === roles.length - 1} aria-label={`Move ${role.title} at ${role.organization} down`} className="px-2 text-zinc-400 hover:text-zinc-100 disabled:opacity-30">↓</button>
              </div>
              <div>
                <p className="font-medium">{index + 1}. {role.title}</p>
                <p className="text-sm text-zinc-400">{role.organization} · {role.start}–{role.end}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Link to={`/roles/${role.id}`} className="rounded border border-zinc-700 px-3 py-1 hover:bg-zinc-800">Edit</Link>
              <button type="button" onClick={() => handleDelete(role)} aria-label={`Delete ${role.title} at ${role.organization}`} className="rounded border border-red-900 px-3 py-1 text-red-400 hover:bg-red-950">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}