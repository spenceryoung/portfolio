import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError, type FieldError } from "../../api/client";
import { createSkill, getSkills, updateSkill } from "../../api/skills";
import Field from "../../components/Field";
import { inputClass } from "../../components/formStyles";
import LoadError from "../../components/LoadError";
import type { Skill } from "../../types/skill";

type FormValues = {
  id: string;
  name: string;
  group: string;
  x: string;
  y: string;
  connectsTo: string[];
};

const emptyForm: FormValues = { id: "", name: "", group: "", x: "", y: "", connectsTo: [] };

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const wholeNumber = { value: /^-?\d+$/, message: "Use a whole number, like 300" };

export default function SkillForm() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();

  const { register, handleSubmit, reset, setValue, control, formState: { errors, isSubmitting } } = useForm<FormValues>({ defaultValues: emptyForm });
  const name = useWatch({ control: control, name: "name" });
  const connectsTo = useWatch({ control: control, name: "connectsTo" });

  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldError[]>([]);

  useEffect(() => {
    getSkills()
      .then(skills => {
        setAllSkills(skills);

        if (!id) {
          return;
        }

        const skill = skills.find(s => s.id === id);

        if (!skill) {
          setLoadError(`Skill "${id}" not found`);
          return;
        }

        reset({
          id: skill.id,
          name: skill.name,
          group: skill.group,
          x: String(skill.x),
          y: String(skill.y),
          connectsTo: skill.connectsTo ?? []
        });
      })
      .catch((err: Error) => setLoadError(err.message))
      .finally(() => setIsLoading(false));
  }, [id, reset]);

  const otherSkills = allSkills.filter(s => s.id !== id);
  const groups = [...new Set(allSkills.map(s => s.group))].sort();
  const original = allSkills.find(s => s.id === id);
  const linkedFrom = original ? allSkills.filter(s => s.connectsTo?.includes(original.name)).map(s => s.name) : [];

  function toggleConnection(skillName: string, checked: boolean) {
    setValue("connectsTo", checked ? [...connectsTo, skillName] : connectsTo.filter(n => n !== skillName));
  }

  function errorFor(field: string) {
    return fieldErrors.find(e => e.field === field || e.field.startsWith(`${field}.`))?.message;
  }

  function fieldError(field: "id" | "name" | "group" | "x" | "y") {
    return errors[field]?.message ?? errorFor(field);
  }

  async function onSubmit(values: FormValues) {
    setSaveError(null);
    setFieldErrors([]);

    const skill: Skill = {
      id: isNew ? values.id.trim() : id,
      name: values.name.trim(),
      group: values.group.trim(),
      x: Number(values.x),
      y: Number(values.y),
      connectsTo: values.connectsTo.length > 0 ? values.connectsTo : null
    };

    try {
      if (isNew) {
        await createSkill(skill);
      } else {
        await updateSkill(id, skill);
      }

      navigate("/skills");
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
    return <p className="text-zinc-400">Loading skill...</p>;
  }

  if (loadError) {
    return <LoadError message={loadError} backTo="/skills" backLabel="Back to skills" />;
  }

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">{isNew ? "New skill" : `Edit: ${name}`}</h2>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Id" error={fieldError("id")}>
          <input className={inputClass} {...register("id", { required: "Id is required", pattern: { value: slugPattern, message: "Use lowercase letters, numbers and hyphens, like restful-apis" } })} disabled={!isNew} placeholder="restful-apis" />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" error={fieldError("name")}>
            <input className={inputClass} {...register("name", { required: "Name is required" })} />
          </Field>

          <Field label="Group" error={fieldError("group")}>
            <input className={inputClass} list="skill-groups" {...register("group", { required: "Group is required" })} />
            <datalist id="skill-groups">
              {groups.map(group => <option key={group} value={group} />)}
            </datalist>
          </Field>
        </div>

        {linkedFrom.length > 0 && name !== original?.name && (
          <p className="rounded border border-amber-900 bg-amber-950 p-3 text-sm text-amber-300">Renaming breaks connections from: {linkedFrom.join(", ")}. Update those skills after saving.</p>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="X position" error={fieldError("x")}>
            <input className={inputClass} type="number" step={1} {...register("x", { required: "X position is required", pattern: wholeNumber })} />
          </Field>

          <Field label="Y position" error={fieldError("y")}>
            <input className={inputClass} type="number" step={1} {...register("y", { required: "Y position is required", pattern: wholeNumber })} />
          </Field>
        </div>

        <fieldset className="rounded border border-zinc-800 p-5">
          <legend className="px-2 text-sm font-medium text-zinc-300">Connects to</legend>

          <div className="grid gap-2 sm:grid-cols-3">
            {otherSkills.map(other => (
              <label key={other.id} className="flex items-center gap-2">
                <input type="checkbox" checked={connectsTo.includes(other.name)} onChange={e => toggleConnection(other.name, e.target.checked)} />
                <span className="text-sm text-zinc-300">{other.name}</span>
              </label>
            ))}
          </div>

          {errorFor("connectsTo") && <p className="mt-2 text-sm text-red-400">{errorFor("connectsTo")}</p>}
        </fieldset>

        {saveError && <p className="rounded border border-red-900 bg-red-950 p-3 text-red-300">{saveError}</p>}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isSubmitting} className="rounded bg-zinc-100 px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-300 disabled:opacity-50">{isSubmitting ? "Saving..." : "Save"}</button>
          <Link to="/skills" className="rounded border border-zinc-700 px-4 py-2 hover:bg-zinc-800">Cancel</Link>
        </div>
      </form>
    </section>
  );
}