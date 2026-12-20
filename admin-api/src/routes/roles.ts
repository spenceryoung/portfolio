import { ErrorResponse } from "@azure/cosmos";
import { Router } from "express";
import { container } from "../cosmos.ts";
import { roleSchema, type RoleItem } from "../schemas/role.ts";
import { z } from "zod";
import { getNextOrder, reorderItems } from "../data/reorder.ts";
import { slugSchema } from "../schemas/shared.ts";

const partitionKey = "role";
const orderSchema = z.array(slugSchema).min(1);

export const rolesRouter = Router();

rolesRouter.get("/", async (_req, res) => {
  const { resources } = await container.items
    .query<RoleItem>({
      query: "SELECT * FROM c WHERE c.type = @type ORDER BY c['order']",
      parameters: [{ name: "@type", value: partitionKey }]
    }, { partitionKey })
    .fetchAll();

  res.json(resources);
});

rolesRouter.get("/:id", async (req, res) => {
  const { resource } = await container.item(req.params.id, partitionKey).read<RoleItem>();

  if (!resource) {
    res.status(404).json({ error: `Role "${req.params.id}" not found` });
    return;
  }

  res.json(resource);
});

rolesRouter.post("/", async (req, res) => {
  const result = roleSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ errors: result.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) });
    return;
  }

  const item: RoleItem = { ...result.data, type: partitionKey, order: await getNextOrder(partitionKey) };

  try {
    const { resource } = await container.items.create(item);
    res.status(201).location(`/api/roles/${item.id}`).json(resource);
  } catch (error) {
    if (error instanceof ErrorResponse && error.code === 409) {
      res.status(409).json({ error: `A role with id "${item.id}" already exists` });
      return;
    }

    throw error;
  }
});

rolesRouter.put("/order", async (req, res) => {
  const result = orderSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ error: "Send the role ids as an array, in the new order" });
    return;
  }

  const saved = await reorderItems(partitionKey, result.data);

  if (!saved) {
    res.status(409).json({ error: "The experience list has changed since it was loaded. Reload the page and try again." });
    return;
  }

  res.status(204).end();
});

rolesRouter.put("/:id", async (req, res) => {
  const result = roleSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({ errors: result.error.issues.map(issue => ({ field: issue.path.join("."), message: issue.message })) });
    return;
  }

  if (result.data.id !== req.params.id) {
    res.status(400).json({ errors: [{ field: "id", message: "Id can't be changed. Create a new role and delete the old one instead." }] });
    return;
  }

  const { resource: existing } = await container.item(req.params.id, partitionKey).read<RoleItem>();

  if (!existing) {
    res.status(404).json({ error: `Role "${req.params.id}" not found` });
    return;
  }

  const item: RoleItem = { ...result.data, type: partitionKey, order: existing.order };

  try {
    const { resource } = await container.item(item.id, partitionKey).replace(item);
    res.json(resource);
  } catch (error) {
    if (error instanceof ErrorResponse && error.code === 404) {
      res.status(404).json({ error: `Role "${req.params.id}" not found` });
      return;
    }

    throw error;
  }
});

rolesRouter.delete("/:id", async (req, res) => {
  try {
    await container.item(req.params.id, partitionKey).delete();
    res.status(204).end();
  } catch (error) {
    if (error instanceof ErrorResponse && error.code === 404) {
      res.status(404).json({ error: `Role "${req.params.id}" not found` });
      return;
    }

    throw error;
  }
});