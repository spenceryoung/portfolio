import { ErrorResponse } from "@azure/cosmos";
import { Router } from "express";
import { container } from "../cosmos.ts";
import { skillSchema, type SkillItem } from "../schemas/skill.ts";

const partitionKey = "skill";

export const skillsRouter = Router();

skillsRouter.get("/", async (_req, res) => {
  const { resources } = await container.items
    .query<SkillItem>({
      query: "SELECT * FROM c WHERE c.type = @type ORDER BY c.name",
      parameters: [{ name: "@type", value: partitionKey }]
    }, { partitionKey })
    .fetchAll();

  res.json(resources);
});

skillsRouter.get("/:id", async (req, res) => {
  const { resource } = await container.item(req.params.id, partitionKey).read<SkillItem>();

  if (!resource) {
    res.status(404).json({ error: `Skill "${req.params.id}" not found` });
    return;
  }

  res.json(resource);
});

skillsRouter.post("/", async (req, res) => {
  const result = skillSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ errors: result.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) });
    return;
  }

  if (await isNameTaken(result.data.name)) {
    res.status(409).json({ errors: [{ field: "name", message: `A skill named "${result.data.name}" already exists` }] });
    return;
  }

  const item: SkillItem = { ...result.data, type: partitionKey };

  try {
    const { resource } = await container.items.create(item);
    res.status(201).location(`/api/skills/${item.id}`).json(resource);
  } catch (error) {
    if (error instanceof ErrorResponse && error.code === 409) {
      res.status(409).json({ error: `A skill with id "${item.id}" already exists` });
      return;
    }

    throw error;
  }
});

skillsRouter.put("/:id", async (req, res) => {
  const result = skillSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ errors: result.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) });
    return;
  }

  if (result.data.id !== req.params.id) {
    res.status(400).json({ errors: [{ field: "id", message: "Id can't be changed. Create a new skill and delete the old one instead." }] });
    return;
  }

  if (await isNameTaken(result.data.name, result.data.id)) {
    res.status(409).json({ errors: [{ field: "name", message: `A skill named "${result.data.name}" already exists` }] });
    return;
  }

  const item: SkillItem = { ...result.data, type: partitionKey };

  try {
    const { resource } = await container.item(item.id, partitionKey).replace(item);
    res.json(resource);
  } catch (error) {
    if (error instanceof ErrorResponse && error.code === 404) {
      res.status(404).json({ error: `Skill "${req.params.id}" not found` });
      return;
    }

    throw error;
  }
});

skillsRouter.delete("/:id", async (req, res) => {
  try {
    await container.item(req.params.id, partitionKey).delete();
    res.status(204).end();
  } catch (error) {
    if (error instanceof ErrorResponse && error.code === 404) {
      res.status(404).json({ error: `Skill "${req.params.id}" not found` });
      return;
    }

    throw error;
  }
});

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