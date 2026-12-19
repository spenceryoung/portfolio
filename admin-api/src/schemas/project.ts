import { z } from "zod";
import { slugSchema } from "./shared.ts";

const builtItemSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1)
});

const caseStudySchema = z.object({
  problem: z.string().min(1),
  role: z.string().min(1),
  built: z.array(builtItemSchema).min(1, "Add at least one item to what was built"),
  result: z.string().min(1)
});

export const projectSchema = z.object({
  slug: slugSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  role: z.string().min(1),
  tech: z.array(z.string().min(1)),
  liveUrl: z.url().nullish(),
  repoUrl: z.url().nullish(),
  confidential: z.boolean().default(false),
  caseStudy: caseStudySchema.nullish(),
  order: z.number().int().nonnegative()
});

export type ProjectInput = z.infer<typeof projectSchema>;

export type ProjectItem = ProjectInput & { id: string; type: "project" };