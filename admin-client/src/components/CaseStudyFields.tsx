import { useFieldArray, useFormContext } from "react-hook-form";
import type { CaseStudy } from "../types/project";
import Field from "./Field";
import { inputClass } from "./formStyles";

type CaseStudyFormValues = {
  includeCaseStudy: boolean;
  caseStudy: CaseStudy;
};

type CaseStudyFieldsProps = {
  errorFor: (field: string) => string | undefined;
};

function requiredIfIncluded(label: string) {
  return (value: string, formValues: CaseStudyFormValues) => !formValues.includeCaseStudy || value.trim() !== "" || `${label} is required`;
}

export default function CaseStudyFields({ errorFor }: CaseStudyFieldsProps) {
  const { register, control, formState: { errors } } = useFormContext<CaseStudyFormValues>();
  const { fields, append, remove } = useFieldArray({ control, name: "caseStudy.built" });

  return (
    <div className="space-y-5">
      <Field label="Problem" error={errors.caseStudy?.problem?.message ?? errorFor("caseStudy.problem")}>
        <textarea className={inputClass} rows={4} {...register("caseStudy.problem", { validate: requiredIfIncluded("Problem") })} />
      </Field>

      <Field label="Role on this project" error={errors.caseStudy?.role?.message ?? errorFor("caseStudy.role")}>
        <textarea className={inputClass} rows={3} {...register("caseStudy.role", { validate: requiredIfIncluded("Role on this project") })} />
      </Field>

      <div>
        <p className="mb-2 text-sm font-medium text-zinc-300">What was built</p>

        <div className="space-y-3">
          {fields.map((field, index) => (
            <div key={field.id} className="space-y-3 rounded border border-zinc-800 p-4">
              <Field label="Item title" error={errors.caseStudy?.built?.[index]?.title?.message ?? errorFor(`caseStudy.built.${index}.title`)}>
                <input className={inputClass} {...register(`caseStudy.built.${index}.title`, { validate: requiredIfIncluded("Item title") })} />
              </Field>

              <Field label="Item description" error={errors.caseStudy?.built?.[index]?.description?.message ?? errorFor(`caseStudy.built.${index}.description`)}>
                <textarea className={inputClass} rows={3} {...register(`caseStudy.built.${index}.description`, { validate: requiredIfIncluded("Item description") })} />
              </Field>

              <button type="button" onClick={() => remove(index)} className="text-sm text-red-400 hover:text-red-300">Remove item</button>
            </div>
          ))}
        </div>

        {errorFor("caseStudy.built") && <p className="mt-2 text-sm text-red-400">{errorFor("caseStudy.built")}</p>}

        <button type="button" onClick={() => append({ title: "", description: "" })} className="mt-3 rounded border border-zinc-700 px-3 py-1 text-sm hover:bg-zinc-800">Add item</button>
      </div>

      <Field label="Result" error={errors.caseStudy?.result?.message ?? errorFor("caseStudy.result")}>
        <textarea className={inputClass} rows={4} {...register("caseStudy.result", { validate: requiredIfIncluded("Result") })} />
      </Field>
    </div>
  );
}