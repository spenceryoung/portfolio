import { useEffect, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError, type FieldError } from "../../api/client";
import { createProject, getProject, updateProject } from "../../api/projects";
import CaseStudyFields from "../../components/CaseStudyFields";
import Field from "../../components/Field";
import { inputClass } from "../../components/formStyles";
import LoadError from "../../components/LoadError";
import type { CaseStudy, ProjectInput } from "../../types/project";

type FormValues = {
  slug: string;
  title: string;
  summary: string;
  role: string;
  tech: string;
  liveUrl: string;
  repoUrl: string;
  confidential: boolean;
  includeCaseStudy: boolean;
  caseStudy: CaseStudy;
};

const emptyCaseStudy: CaseStudy = { problem: "", role: "", built: [{ title: "", description: "" }], result: "" };

const emptyForm: FormValues = { slug: "", title: "", summary: "", role: "", tech: "", liveUrl: "", repoUrl: "", confidential: false, includeCaseStudy: false, caseStudy: emptyCaseStudy };

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isUrlOrEmpty(value: string) {
  if (value.trim() === "") {
    return true;
  }

  try {
    new URL(value);
    return true;
  } catch {
    return "Enter a full URL, like https://example.com";
  }
}

export default function ProjectForm() {
  const { slug } = useParams();
  const isNew = !slug;
  const navigate = useNavigate();

  const methods = useForm<FormValues>({ defaultValues: emptyForm });
  const { register, handleSubmit, reset, setValue, control, formState: { errors, isSubmitting } } = methods;
  const title = useWatch({ control: control, name: "title" });
  const includeCaseStudy = useWatch({ control: control, name: "includeCaseStudy" });

  const [isLoading, setIsLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);

  useEffect(() => {
    if (!slug) {
      return;
    }

    getProject(slug)
      .then(project => {
        reset({
          slug: project.slug,
          title: project.title,
          summary: project.summary,
          role: project.role,
          tech: project.tech.join(", "),
          liveUrl: project.liveUrl ?? "",
          repoUrl: project.repoUrl ?? "",
          confidential: project.confidential,
          includeCaseStudy: project.caseStudy != null,
          caseStudy: project.caseStudy ?? emptyCaseStudy
        });
      })
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setIsLoading(false));
  }, [slug, reset]);

  function errorFor(field: string) {
    return fieldErrors.find(e => e.field === field)?.message;
  }

  function fieldError(field: "slug" | "title" | "summary" | "role" | "tech" | "liveUrl" | "repoUrl") {
    return errors[field]?.message ?? errorFor(field);
  }

  async function onSubmit(values: FormValues) {
    setSaveError(null);
    setFieldErrors([]);

    if (values.includeCaseStudy && values.caseStudy.built.length === 0) {
      setFieldErrors([{ field: "caseStudy.built", message: "Add at least one item to what was built" }]);
      setSaveError("Fix the highlighted fields and try again.");
      return;
    }

    const input: ProjectInput = {
      slug: isNew ? values.slug.trim() : slug,
      title: values.title.trim(),
      summary: values.summary.trim(),
      role: values.role.trim(),
      tech: values.tech.split(",").map(t => t.trim()).filter(t => t.length > 0),
      liveUrl: values.liveUrl.trim() || null,
      repoUrl: values.repoUrl.trim() || null,
      confidential: values.confidential,
      caseStudy: values.includeCaseStudy ? values.caseStudy : null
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
        setSaveError(err.fieldErrors.length > 0 ? "Fix the highlighted fields and try again." : err.message);
      } else {
        setSaveError("Save failed");
      }
    }
  }

  if (isLoading) {
    return <p className="text-zinc-400">Loading project...</p>;
  }

  if (loadError) {
    return <LoadError message={loadError} backTo="/projects" backLabel="Back to projects" />;
  }

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">{isNew ? "New project" : `Edit: ${title}`}</h2>

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <Field label="Slug" error={fieldError("slug")}>
            <input className={inputClass} {...register("slug", { required: "Slug is required", pattern: { value: slugPattern, message: "Use lowercase letters, numbers and hyphens, like feature-flags" } })} disabled={!isNew} />
          </Field>

          <Field label="Title" error={fieldError("title")}>
            <input className={inputClass} {...register("title", { required: "Title is required" })} />
          </Field>

          <Field label="Summary" error={fieldError("summary")}>
            <textarea className={inputClass} rows={3} {...register("summary", { required: "Summary is required" })} />
          </Field>

          <Field label="Role" error={fieldError("role")}>
            <input className={inputClass} {...register("role", { required: "Role is required" })} />
          </Field>

          <Field label="Tech (comma-separated)" error={fieldError("tech")}>
            <input className={inputClass} {...register("tech")} placeholder="C#, ASP.NET Core, SQL Server" />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Live URL" error={fieldError("liveUrl")}>
              <input className={inputClass} type="url" {...register("liveUrl", { validate: isUrlOrEmpty })} />
            </Field>

            <Field label="Repo URL" error={fieldError("repoUrl")}>
              <input className={inputClass} type="url" {...register("repoUrl", { validate: isUrlOrEmpty })} />
            </Field>
          </div>

          <label className="flex items-center gap-2">
            <input type="checkbox" {...register("confidential")} />
            <span className="text-sm text-zinc-300">Confidential (work project that can't be shared publicly)</span>
          </label>

          <fieldset className="space-y-5 rounded border border-zinc-800 p-5">
            <legend className="px-2 text-lg font-semibold">Case study</legend>

            <label className="flex items-center gap-2">
              <input type="checkbox" {...register("includeCaseStudy", { onChange: e => { if (!e.target.checked) setValue("caseStudy", emptyCaseStudy); } })} />
              <span className="text-sm text-zinc-300">Include a case study for this project</span>
            </label>

            {includeCaseStudy && <CaseStudyFields errorFor={errorFor} />}
          </fieldset>

          {saveError && <p className="rounded border border-red-900 bg-red-950 p-3 text-red-300">{saveError}</p>}

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isSubmitting} className="rounded bg-zinc-100 px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-300 disabled:opacity-50">{isSubmitting ? "Saving..." : "Save"}</button>
            <Link to="/projects" className="rounded border border-zinc-700 px-4 py-2 hover:bg-zinc-800">Cancel</Link>
          </div>
        </form>
      </FormProvider>
    </section>
  );
}