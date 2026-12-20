import { roleSchema } from "../schemas/role.ts";
import { createCrudRouter } from "./createCrudRouter.ts";

export const rolesRouter = createCrudRouter({
  type: "role",
  label: "Role",
  schema: roleSchema,
  idField: "id",
  sortBy: "order"
});