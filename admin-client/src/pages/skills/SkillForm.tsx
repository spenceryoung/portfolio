import { useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError, type FieldError } from "../../api/client";
import { createSkill, getSkills, updateSkill } from "../../api/skills";
import Field from "../../components/Field";
import { inputClass } from "../../components/formStyles";
import type { Skill } from "../../types/skill";
import LoadError from "../../components/LoadError";

type FormValues = {
  id: string;
  name: string;
  group: string;
  x: string;
  y: string;
  connectsTo: string[];
};

const emptyForm: FormValues = { id: "", name: "", group: "", x: "", y: "", connectsTo: [] };

export default function SkillForm() {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();

  const [values, setValues] = useState<FormValues>(emptyForm);
  const [allSkills, setAllSkills] = useState<Skill[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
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

        setValues({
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
  }, [id]);

  const otherSkills = allSkills.filter(s => s.id !== id);
  const groups = [...new Set(allSkills.map(s => s.group))].sort();
  const original = allSkills.find(s => s.id === id);
  const linkedFrom = original ? allSkills.filter(s => s.connectsTo?.includes(original.name)).map(s => s.name) : [];

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues(current => ({ ...current, [field]: value }));
  }

  function toggleConnection(name: string, checked: boolean) {
    setValues(current => ({ ...current, connectsTo: checked ? [...current.connectsTo, name] : current.connectsTo.filter(n => n !== name) }));
  }

  function errorFor(field: string) {
    return fieldErrors.find(e => e.field === field || e.field.startsWith(`${field}.`))?.message;
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);
    setError(null);
    setFieldErrors([]);

    const skill: Skill = {
      id: values.id.trim(),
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
        setError(err.fieldErrors.length > 0 ? "Fix the highlighted fields and try again." : err.message);
      } else {
        setError("Save failed");
      }
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return <p className="text-zinc-400">Loading skill...</p>;
  }

  if (loadError) {
    return <LoadError message={loadError} backTo="/skills" backLabel="Back to Skills" />;
  }

  return (
    <section>
      <h2 className="mb-6 text-2xl font-semibold">{isNew ? "New skill" : `Edit: ${values.name}`}</h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Field label="Id" error={errorFor("id")}>
          <input className={inputClass} value={values.id} onChange={e => updateField("id", e.target.value)} disabled={!isNew} placeholder="restful-apis" required />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" error={errorFor("name")}>
            <input className={inputClass} value={values.name} onChange={e => updateField("name", e.target.value)} required />
          </Field>

          <Field label="Group" error={errorFor("group")}>
            <input className={inputClass} list="skill-groups" value={values.group} onChange={e => updateField("group", e.target.value)} required />
            <datalist id="skill-groups">
              {groups.map(group => <option key={group} value={group} />)}
            </datalist>
          </Field>
        </div>

        {linkedFrom.length > 0 && values.name !== original?.name && (
          <p className="rounded border border-amber-900 bg-amber-950 p-3 text-sm text-amber-300">Renaming breaks connections from: {linkedFrom.join(", ")}. Update those skills after saving.</p>
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="X position" error={errorFor("x")}>
            <input className={inputClass} type="number" step={1} value={values.x} onChange={e => updateField("x", e.target.value)} required />
          </Field>

          <Field label="Y position" error={errorFor("y")}>
            <input className={inputClass} type="number" step={1} value={values.y} onChange={e => updateField("y", e.target.value)} required />
          </Field>
        </div>

        <fieldset className="rounded border border-zinc-800 p-5">
          <legend className="px-2 text-sm font-medium text-zinc-300">Connects to</legend>

          <div className="grid gap-2 sm:grid-cols-3">
            {otherSkills.map(other => (
              <label key={other.id} className="flex items-center gap-2">
                <input type="checkbox" checked={values.connectsTo.includes(other.name)} onChange={e => toggleConnection(other.name, e.target.checked)} />
                <span className="text-sm text-zinc-300">{other.name}</span>
              </label>
            ))}
          </div>

          {errorFor("connectsTo") && <p className="mt-2 text-sm text-red-400">{errorFor("connectsTo")}</p>}
        </fieldset>

        {error && <p className="mb-6 rounded border border-red-900 bg-red-950 p-3 text-red-300">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={isSaving} className="rounded bg-zinc-100 px-4 py-2 font-medium text-zinc-900 hover:bg-zinc-300 disabled:opacity-50">{isSaving ? "Saving..." : "Save"}</button>
          <Link to="/skills" className="rounded border border-zinc-700 px-4 py-2 hover:bg-zinc-800">Cancel</Link>
        </div>
      </form>
    </section>
  );
}