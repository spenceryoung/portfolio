import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError, type FieldError } from "../../api/client";
import { getProjects } from "../../api/projects";
import { createRole, getRole, updateRole } from "../../api/roles";
import Field from "../../components/Field";
import { inputClass } from "../../components/formStyles";
import LoadError from "../../components/LoadError";
import type { Project } from "../../types/project";
import type { RoleInput } from "../../types/role";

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
};

const emptyForm: FormValues = { id: "", title: "", organization: "", location: "", remote: false, start: "", end: "", highlights: "", tech: "", projectSlugs: [] };

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const yearPattern = /^\d{4}$/;

function endNotBeforeStart(end: string, values: FormValues) {
  if (end === "Present" || !yearPattern.test(values.start)) {
    return true;
  }

  return Number(end) >= Number(values.start) || "End can't be before start";
}

export default function RoleForm() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();

  const { register, handleSubmit, reset, setValue, control, formState: { errors, isSubmitting } } = useForm<FormValues>({ defaultValues: emptyForm });
  const title = useWatch({ control: control, name: "title" });
  const projectSlugs = useWatch({ control: control, name: "projectSlugs" });

  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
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
        reset({
          id: role.id,
          title: role.title,
          organization: role.organization,
          location: role.location,
          remote: role.remote ?? false,
          start: role.start,
          end: role.end,
          highlights: role.highlights.join("\n"),
          tech: role.tech.join(", "),
          projectSlugs: role.projectSlugs ?? []
        });
      })
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setIsLoading(false));
  }, [id, reset]);

  function toggleProject(slug: string, checked: boolean) {
    setValue("projectSlugs", checked ? [...projectSlugs, slug] : projectSlugs.filter(s => s !== slug));
  }

  function errorFor(field: string) {
    return fieldErrors.find(e => e.field === field || e.field.startsWith(`${field}.`))?.message;
  }

  function fieldError(field: "id" | "title" | "organization" | "location" | "start" | "end" | "highlights" | "tech") {
    return errors[field]?.message ?? errorFor(field);
  }

  async function onSubmit(values: FormValues) {
    setSaveError(null);
    setFieldErrors([]);

    const role: RoleInput = {
      id: isNew ? values.id.trim() : id,
      title: values.title.trim(),
      organization: values.organization.trim(),
      location: values.location.trim(),
      remote: values.remote,
      start: values.start.trim(),
      end: values.end.trim(),
      highlights: values.highlights.split("\n").map(h => h.trim()).filter(h => h.length > 0),
      tech: values.tech.split(",").map(t => t.trim()).filter(t => t.length > 0),
      projectSlugs: values.projectSlugs.length > 0 ? values.projectSlugs : null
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
        setSaveError(err.fieldErrors.length > 0 ? "Fix the highlighted fields and try again." : err.message);
      } else {
        setSaveError("Save failed");
      }
    }
  }

  if (isLoading) {
    return <p className="text-zinc-400">Loading role...</p>;
  }

  if (loadError) {
    return <LoadError message={loadError} backTo="/roles" backLabel="Back to experience" />;
  }

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">{isNew ? "New role" : `Edit: ${title}`}</h2>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Id" error={fieldError("id")}>
          <input className={inputClass} {...register("id", { required: "Id is required", pattern: { value: slugPattern, message: "Use lowercase letters, numbers and hyphens, like dragon-dev" } })} disabled={!isNew} placeholder="dragon-dev" />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title" error={fieldError("title")}>
            <input className={inputClass} {...register("title", { required: "Title is required" })} />
          </Field>

          <Field label="Organization" error={fieldError("organization")}>
            <input className={inputClass} {...register("organization", { required: "Organization is required" })} />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Location" error={fieldError("location")}>
            <input className={inputClass} {...register("location", { required: "Location is required" })} />
          </Field>

          <Field label="Start" error={fieldError("start")}>
            <input className={inputClass} {...register("start", { required: "Start is required", pattern: { value: yearPattern, message: "Use a four-digit year, like 2017" } })} placeholder="2017" />
          </Field>

          <Field label="End" error={fieldError("end")}>
            <input className={inputClass} {...register("end", { required: "End is required", pattern: { value: /^(\d{4}|Present)$/, message: "Use a four-digit year, like 2026, or Present" }, validate: endNotBeforeStart })} placeholder="Present" />
          </Field>
        </div>

        <label className="flex items-center gap-2">
          <input type="checkbox" {...register("remote")} />
          <span className="text-sm text-zinc-300">Remote</span>
        </label>

        <Field label="Highlights (one per line)" error={fieldError("highlights")}>
          <textarea className={inputClass} rows={6} {...register("highlights")} />
        </Field>

        <Field label="Tech (comma-separated)" error={fieldError("tech")}>
          <input className={inputClass} {...register("tech")} />
        </Field>

        <fieldset className="rounded border border-zinc-800 p-5">
          <legend className="px-2 text-sm font-medium text-zinc-300">Related projects</legend>

          <div className="grid gap-2 sm:grid-cols-2">
            {projects.map(project => (
              <label key={project.slug} className="flex items-center gap-2">
                <input type="checkbox" checked={projectSlugs.includes(project.slug)} onChange={e => toggleProject(project.slug, e.target.checked)} />
                <span className="text-sm text-zinc-300">{project.title}</span>
              </label>
            ))}
          </div>

          {errorFor("projectSlugs") && <p className="mt-2 text-sm text-red-400">{errorFor("projectSlugs")}</p>}
        </fieldset>

        {saveError && <p className="rounded border border-red-900 bg-red-950 p-3 text-red-300">{saveError}</p>}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isSubmitting} className="rounded bg-zinc-100 px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-300 disabled:opacity-50">{isSubmitting ? "Saving..." : "Save"}</button>
          <Link to="/roles" className="rounded border border-zinc-700 px-4 py-2 hover:bg-zinc-800">Cancel</Link>
        </div>
      </form>
    </section>
  );
}