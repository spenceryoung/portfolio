import { projectSchema } from "../schemas/project.ts";
import { createCrudRouter } from "./createCrudRouter.ts";

export const projectsRouter = createCrudRouter({
  type: "project",
  label: "Project",
  schema: projectSchema,
  idField: "slug",
  sortBy: "order"
});