import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError, type FieldError } from "../../api/client";
import { getProjects } from "../../api/projects";
import { createRole, getRole, updateRole } from "../../api/roles";
import Field from "../../components/Field";
import { inputClass } from "../../components/formStyles";
import type { Project } from "../../types/project";
import type { Role } from "../../types/role";
import LoadError from "../../components/LoadError";

type FormValues = {
  id: string;
  title: string;
  organization: string;
  location: string;
  remote: boolean;
  start: string;
  end: string;
  highlights: string;
  tech: string;
  projectSlugs: string[];
  order: string;
};

const emptyForm: FormValues = { id: "", title: "", organization: "", location: "", remote: false, start: "", end: "", highlights: "", tech: "", projectSlugs: [], order: "" };

export default function RoleForm() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();

  const [values, setValues] = useState<FormValues>(emptyForm);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch(() => setProjects([]));
  }, []);

  useEffect(() => {
    if (!id) {
      return;
    }

    getRole(id)
      .then(role => {
        setValues({
          id: role.id,
          title: role.title,
          organization: role.organization,
          location: role.location,
          remote: role.remote ?? false,
          start: role.start,
          end: role.end,
          highlights: role.highlights.join("\n"),
          tech: role.tech.join(", "),
          projectSlugs: role.projectSlugs ?? [],
          order: String(role.order)
        });
      })
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setIsLoading(false));
  }, [id]);

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues(current => ({ ...current, [field]: value }));
  }

  function toggleProject(slug: string, checked: boolean) {
    setValues(current => ({ ...current, projectSlugs: checked ? [...current.projectSlugs, slug] : current.projectSlugs.filter(s => s !== slug) }));
  }

  function errorFor(field: string) {
    return fieldErrors.find(e => e.field === field || e.field.startsWith(`${field}.`))?.message;
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setFieldErrors([]);

    const role: Role = {
      id: values.id.trim(),
      title: values.title.trim(),
      organization: values.organization.trim(),
      location: values.location.trim(),
      remote: values.remote,
      start: values.start.trim(),
      end: values.end.trim(),
      highlights: values.highlights.split("\n").map(h => h.trim()).filter(h => h.length > 0),
      tech: values.tech.split(",").map(t => t.trim()).filter(t => t.length > 0),
      projectSlugs: values.projectSlugs.length > 0 ? values.projectSlugs : null,
      order: Number(values.order)
    };

    try {
      if (isNew) {
        await createRole(role);
      } else {
        await updateRole(id, role);
      }

      navigate("/roles");
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setError(err.fieldErrors.length > 0 ? "Fix the highlighted fields and try again." : err.message);
      } else {
        setError("Save failed");
      }
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <p className="text-zinc-400">Loading role...</p>;
  }

  if (loadError) {
    return <LoadError message={loadError} backTo="/roles" backLabel="Back to Experience" />;
  }

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">{isNew ? "New role" : `Edit: ${values.title}`}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Id" error={errorFor("id")}>
          <input className={inputClass} value={values.id} onChange={e => updateField("id", e.target.value)} disabled={!isNew} placeholder="dragon-dev" required />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title" error={errorFor("title")}>
            <input className={inputClass} value={values.title} onChange={e => updateField("title", e.target.value)} required />
          </Field>

          <Field label="Organization" error={errorFor("organization")}>
            <input className={inputClass} value={values.organization} onChange={e => updateField("organization", e.target.value)} required />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Location" error={errorFor("location")}>
            <input className={inputClass} value={values.location} onChange={e => updateField("location", e.target.value)} required />
          </Field>

          <Field label="Start" error={errorFor("start")}>
            <input className={inputClass} value={values.start} onChange={e => updateField("start", e.target.value)} placeholder="2017" required />
          </Field>

          <Field label="End" error={errorFor("end")}>
            <input className={inputClass} value={values.end} onChange={e => updateField("end", e.target.value)} placeholder="Present" required />
          </Field>
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={values.remote} onChange={e => updateField("remote", e.target.checked)} />
          <span className="text-sm text-zinc-300">Remote</span>
        </label>

        <Field label="Highlights (one per line)" error={errorFor("highlights")}>
          <textarea className={inputClass} rows={6} value={values.highlights} onChange={e => updateField("highlights", e.target.value)} />
        </Field>

        <Field label="Tech (comma-separated)" error={errorFor("tech")}>
          <input className={inputClass} value={values.tech} onChange={e => updateField("tech", e.target.value)} />
        </Field>

        <fieldset className="rounded border border-zinc-800 p-5">
          <legend className="px-2 text-sm font-medium text-zinc-300">Related projects</legend>

          <div className="grid gap-2 sm:grid-cols-2">
            {projects.map(project => (
              <label key={project.slug} className="flex items-center gap-2">
                <input type="checkbox" checked={values.projectSlugs.includes(project.slug)} onChange={e => toggleProject(project.slug, e.target.checked)} />
                <span className="text-sm text-zinc-300">{project.title}</span>
              </label>
            ))}
          </div>

          {errorFor("projectSlugs") && <p className="mt-2 text-sm text-red-400">{errorFor("projectSlugs")}</p>}
        </fieldset>

        <Field label="Order" error={errorFor("order")}>
          <input className={inputClass} type="number" min={0} step={1} value={values.order} onChange={e => updateField("order", e.target.value)} required />
        </Field>

        {error && <p className="mb-6 rounded border border-red-900 bg-red-950 p-3 text-red-300">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isSaving} className="rounded bg-zinc-100 px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-300 disabled:opacity-50">{isSaving ? "Saving..." : "Save"}</button>
          <Link to="/roles" className="rounded border border-zinc-700 px-4 py-2 hover:bg-zinc-800">Cancel</Link>
        </div>
      </form>
    </section>
  );
}