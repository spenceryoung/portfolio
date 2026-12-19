import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError, type FieldError } from "../../api/client";
import { createProject, getProject, updateProject } from "../../api/projects";
import Field from "../../components/Field";
import { inputClass } from "../../components/formStyles";
import type { CaseStudy, ProjectInput } from "../../types/project";
import CaseStudyFields from "../../components/CaseStudyFields";
import LoadError from "../../components/LoadError";

type FormValues = {
  slug: string;
  title: string;
  summary: string;
  role: string;
  tech: string;
  liveUrl: string;
  repoUrl: string;
  confidential: boolean;
  order: string;
};

const emptyForm: FormValues = { slug: "", title: "", summary: "", role: "", tech: "", liveUrl: "", repoUrl: "", confidential: false, order: "" };
const emptyCaseStudy: CaseStudy = { problem: "", role: "", built: [{ title: "", description: "" }], result: "" };

export default function ProjectForm() {
  const { slug } = useParams();
  const isNew = !slug;
  const navigate = useNavigate();

  const [values, setValues] = useState<FormValues>(emptyForm);
  const [caseStudy, setCaseStudy] = useState<CaseStudy | null>(null);
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);

  useEffect(() => {
    if (!slug) {
      return;
    }

    getProject(slug)
      .then(project => {
        setValues({
          slug: project.slug,
          title: project.title,
          summary: project.summary,
          role: project.role,
          tech: project.tech.join(", "),
          liveUrl: project.liveUrl ?? "",
          repoUrl: project.repoUrl ?? "",
          confidential: project.confidential,
          order: String(project.order)
        });
        setCaseStudy(project.caseStudy ?? null);
      })
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setIsLoading(false));
  }, [slug]);

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues(current => ({ ...current, [field]: value }));
  }

  function errorFor(field: string) {
    return fieldErrors.find(e => e.field === field)?.message;
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setFieldErrors([]);

    const input: ProjectInput = {
      slug: values.slug.trim(),
      title: values.title.trim(),
      summary: values.summary.trim(),
      role: values.role.trim(),
      tech: values.tech.split(",").map(t => t.trim()).filter(t => t.length > 0),
      liveUrl: values.liveUrl.trim() || null,
      repoUrl: values.repoUrl.trim() || null,
      confidential: values.confidential,
      caseStudy: caseStudy,
      order: Number(values.order)
    };

    try {
      if (isNew) {
        await createProject(input);
      } else {
        await updateProject(slug, input);
      }

      navigate("/projects");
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
    return <p className="text-zinc-400">Loading project...</p>;
  }

  if (loadError) {
  return <LoadError message={loadError} backTo="/projects" backLabel="Back to Projects" />;
}

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">{isNew ? "New project" : `Edit: ${values.title}`}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Slug" error={errorFor("slug")}>
          <input className={inputClass} value={values.slug} onChange={e => updateField("slug", e.target.value)} disabled={!isNew} required />
        </Field>

        <Field label="Title" error={errorFor("title")}>
          <input className={inputClass} value={values.title} onChange={e => updateField("title", e.target.value)} required />
        </Field>

        <Field label="Summary" error={errorFor("summary")}>
          <textarea className={inputClass} rows={3} value={values.summary} onChange={e => updateField("summary", e.target.value)} required />
        </Field>

        <Field label="Role" error={errorFor("role")}>
          <input className={inputClass} value={values.role} onChange={e => updateField("role", e.target.value)} required />
        </Field>

        <Field label="Tech (comma-separated)" error={errorFor("tech")}>
          <input className={inputClass} value={values.tech} onChange={e => updateField("tech", e.target.value)} placeholder="C#, ASP.NET Core, SQL Server" />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Live URL" error={errorFor("liveUrl")}>
            <input className={inputClass} type="url" value={values.liveUrl} onChange={e => updateField("liveUrl", e.target.value)} />
          </Field>

          <Field label="Repo URL" error={errorFor("repoUrl")}>
            <input className={inputClass} type="url" value={values.repoUrl} onChange={e => updateField("repoUrl", e.target.value)} />
          </Field>
        </div>

        <Field label="Order" error={errorFor("order")}>
          <input className={inputClass} type="number" min={0} step={1} value={values.order} onChange={e => updateField("order", e.target.value)} required />
        </Field>

        <label className="flex items-center gap-2">
          <input type="checkbox" checked={values.confidential} onChange={e => updateField("confidential", e.target.checked)} />
          <span className="text-sm text-zinc-300">Confidential (work project that can't be shared publicly)</span>
        </label>

        <fieldset className="space-y-5 rounded border border-zinc-800 p-5">
          <legend className="px-2 text-lg font-semibold">Case study</legend>

          <label className="flex items-center gap-2">
            <input type="checkbox" checked={caseStudy !== null} onChange={e => setCaseStudy(e.target.checked ? emptyCaseStudy : null)} />
            <span className="text-sm text-zinc-300">Include a case study for this project</span>
          </label>

          {caseStudy && <CaseStudyFields value={caseStudy} onChange={setCaseStudy} errorFor={errorFor} />}
        </fieldset>

        {error && <p className="rounded border border-red-900 bg-red-950 p-3 text-red-300">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isSaving} className="rounded bg-zinc-100 px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-300 disabled:opacity-50">{isSaving ? "Saving..." : "Save"}</button>
          <Link to="/projects" className="rounded border border-zinc-700 px-4 py-2 hover:bg-zinc-800">Cancel</Link>
        </div>
      </form>
    </section>
  );
}