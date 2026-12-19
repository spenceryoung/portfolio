import { z } from "zod";
import { slugSchema } from "./shared.ts";

export const roleSchema = z.object({
  id: slugSchema,
  title: z.string().min(1),
  organization: z.string().min(1),
  location: z.string().min(1),
  remote: z.boolean().default(false),
  start: z.string().regex(/^\d{4}$/, "Use a four-digit year, like 2017"),
  end: z.string().regex(/^(\d{4}|Present)$/, "Use a four-digit year, like 2026, or Present"),
  highlights: z.array(z.string().min(1)),
  tech: z.array(z.string().min(1)),
  projectSlugs: z.array(slugSchema).nullish(),
  order: z.number().int().nonnegative()
}).refine(role => role.end === "Present" || Number(role.end) >= Number(role.start), { message: "End can't be before start", path: ["end"] });

export type RoleInput = z.infer<typeof roleSchema>;

export type RoleItem = RoleInput & { type: "role" };