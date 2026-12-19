import { z } from "zod";
import { slugSchema } from "./shared.ts";

export const roleSchema = z.object({
  id: slugSchema,
  title: z.string().min(1),
  organization: z.string().min(1),
  location: z.string().min(1),
  remote: z.boolean().default(false),
  start: z.string().min(1),
  end: z.string().min(1),
  highlights: z.array(z.string().min(1)),
  tech: z.array(z.string().min(1)),
  projectSlugs: z.array(slugSchema).nullish(),
  order: z.number().int().nonnegative()
});

export type RoleInput = z.infer<typeof roleSchema>;

export type RoleItem = RoleInput & { type: "role" };