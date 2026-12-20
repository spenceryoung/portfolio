import { ErrorResponse } from "@azure/cosmos";
import { Router } from "express";
import { container } from "../cosmos.ts";
import { projectSchema, type ProjectItem } from "../schemas/project.ts";
import { z } from "zod";
import { getNextOrder, reorderItems } from "../data/reorder.ts";
import { slugSchema } from "../schemas/shared.ts";

const partitionKey = "project";
const orderSchema = z.array(slugSchema).min(1);

export const projectsRouter = Router();

projectsRouter.get("/", async (_req, res) => {
  const { resources } = await container.items
    .query<ProjectItem>({
      query: "SELECT * FROM c WHERE c.type = @type ORDER BY c['order']",
      parameters: [{ name: "@type", value: partitionKey }]
    }, { partitionKey })
    .fetchAll();

  res.json(resources);
});

projectsRouter.get("/:slug", async (req, res) => {
  const { resource } = await container.item(req.params.slug, partitionKey).read<ProjectItem>();

  if (!resource) {
    res.status(404).json({ error: `Project "${req.params.slug}" not found` });
    return;
  }

  res.json(resource);
});

projectsRouter.post("/", async (req, res) => {
  const result = projectSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ errors: result.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) });
    return;
  }

  const item: ProjectItem = { ...result.data, id: result.data.slug, type: partitionKey, order: await getNextOrder(partitionKey) };

  try {
    const { resource } = await container.items.create(item);
    res.status(201).location(`/api/projects/${item.id}`).json(resource);
  } catch (error) {
    if (error instanceof ErrorResponse && error.code === 409) {
      res.status(409).json({ error: `A project with slug "${item.slug}" already exists` });
      return;
    }

    throw error;
  }
});

projectsRouter.put("/order", async (req, res) => {
  const result = orderSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ error: "Send the project slugs as an array, in the new order" });
    return;
  }

  const saved = await reorderItems(partitionKey, result.data);

  if (!saved) {
    res.status(409).json({ error: "The project list has changed since it was loaded. Reload the page and try again." });
    return;
  }

  res.status(204).end();
});

projectsRouter.put("/:slug", async (req, res) => {
  const result = projectSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ errors: result.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) });
    return;
  }

  if (result.data.slug !== req.params.slug) {
    res.status(400).json({ errors: [{ field: "slug", message: "Slug can't be changed. Create a new project and delete the old one instead." }] });
    return;
  }

  const { resource: existing } = await container.item(req.params.slug, partitionKey).read<ProjectItem>();

  if (!existing) {
    res.status(404).json({ error: `Project "${req.params.slug}" not found` });
    return;
  }

  const item: ProjectItem = { ...result.data, id: result.data.slug, type: partitionKey, order: existing.order };

  try {
    const { resource } = await container.item(item.id, partitionKey).replace(item);
    res.json(resource);
  } catch (error) {
    if (error instanceof ErrorResponse && error.code === 404) {
      res.status(404).json({ error: `Project "${req.params.slug}" not found` });
      return;
    }

    throw error;
  }
});

projectsRouter.delete("/:slug", async (req, res) => {
  try {
    await container.item(req.params.slug, partitionKey).delete();
    res.status(204).end();
  } catch (error) {
    if (error instanceof ErrorResponse && error.code === 404) {
      res.status(404).json({ error: `Project "${req.params.slug}" not found` });
      return;
    }

    throw error;
  }
});