import Field from "./Field";
import { inputClass } from "./formStyles";
import type { BuiltItem, CaseStudy } from "../types/project";

type CaseStudyFieldsProps = {
  value: CaseStudy;
  onChange: (value: CaseStudy) => void;
  errorFor: (field: string) => string | undefined;
};

export default function CaseStudyFields({ value, onChange, errorFor }: CaseStudyFieldsProps) {
  function updateBuiltItem(index: number, changes: Partial<BuiltItem>) {
    onChange({ ...value, built: value.built.map((item, i) => (i === index ? { ...item, ...changes } : item)) });
  }

  function addBuiltItem() {
    onChange({ ...value, built: [...value.built, { title: "", description: "" }] });
  }

  function removeBuiltItem(index: number) {
    onChange({ ...value, built: value.built.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-5">
      <Field label="Problem" error={errorFor("caseStudy.problem")}>
        <textarea className={inputClass} rows={4} value={value.problem} onChange={e => onChange({ ...value, problem: e.target.value })} required />
      </Field>

      <Field label="Role on this project" error={errorFor("caseStudy.role")}>
        <textarea className={inputClass} rows={3} value={value.role} onChange={e => onChange({ ...value, role: e.target.value })} required />
      </Field>

      <div>
        <p className="mb-2 text-sm font-medium text-zinc-300">What was built</p>

        <div className="space-y-3">
          {value.built.map((item, index) => (
            <div key={index} className="space-y-3 rounded border border-zinc-800 p-4">
              <Field label="Title" error={errorFor(`caseStudy.built.${index}.title`)}>
                <input className={inputClass} value={item.title} onChange={e => updateBuiltItem(index, { title: e.target.value })} required />
              </Field>

              <Field label="Description" error={errorFor(`caseStudy.built.${index}.description`)}>
                <textarea className={inputClass} rows={3} value={item.description} onChange={e => updateBuiltItem(index, { description: e.target.value })} required />
              </Field>

              <button type="button" onClick={() => removeBuiltItem(index)} className="text-sm text-red-400 hover:text-red-300">Remove item</button>
            </div>
          ))}
        </div>

        {errorFor("caseStudy.built") && <p className="mt-2 text-sm text-red-400">{errorFor("caseStudy.built")}</p>}

        <button type="button" onClick={addBuiltItem} className="mt-3 rounded border border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-800">Add item</button>
      </div>

      <Field label="Result" error={errorFor("caseStudy.result")}>
        <textarea className={inputClass} rows={4} value={value.result} onChange={e => onChange({ ...value, result: e.target.value })} required />
      </Field>
    </div>
  );
}