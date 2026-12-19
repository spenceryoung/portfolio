import { z } from "zod";
import { slugSchema } from "./shared.ts";

export const skillSchema = z.object({
  id: slugSchema,
  name: z.string().min(1),
  group: z.string().min(1),
  x: z.number().int(),
  y: z.number().int(),
  connectsTo: z.array(z.string().min(1)).nullish()
});

export type SkillInput = z.infer<typeof skillSchema>;

export type SkillItem = SkillInput & { type: "skill" };