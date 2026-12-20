import { container } from "../cosmos.ts";
import { skillSchema } from "../schemas/skill.ts";
import { createCrudRouter } from "./createCrudRouter.ts";

const partitionKey = "skill";

async function isNameTaken(name: string, excludeId?: string): Promise<boolean> {
  const { resources } = await container.items
    .query<{ id: string }>({
      query: "SELECT TOP 1 c.id FROM c WHERE c.type = @type AND LOWER(c.name) = LOWER(@name) AND c.id != @excludeId",
      parameters: [
        { name: "@type", value: partitionKey },
        { name: "@name", value: name },
        { name: "@excludeId", value: excludeId ?? "" }
      ]
    }, { partitionKey })
    .fetchAll();

  return resources.length > 0;
}

export const skillsRouter = createCrudRouter({
  type: partitionKey,
  label: "Skill",
  schema: skillSchema,
  idField: "id",
  sortBy: "name",
  checkConflict: async (input, excludeId) => {
    if (await isNameTaken(input.name, excludeId)) {
      return { field: "name", message: `A skill named "${input.name}" already exists` };
    }

    return undefined;
  }
});