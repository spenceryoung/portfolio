import { Router } from "express";
import { z, type ZodType } from "zod";
import { container } from "../cosmos.ts";
import { getNextOrder, reorderItems } from "../data/reorder.ts";
import { validateBody } from "../middleware/validateBody.ts";
import { slugSchema } from "../schemas/shared.ts";

export type FieldError = {
  field: string;
  message: string;
};

type CrudRouterOptions<TInput extends object> = {
  type: string;
  label: string;
  schema: ZodType<TInput>;
  idField: keyof TInput & string;
  sortBy: "order" | "name";
  checkConflict?: (input: TInput, excludeId?: string) => Promise<FieldError | undefined>;
};

const orderSchema = z.array(slugSchema).min(1);

export function createCrudRouter<TInput extends object>(options: CrudRouterOptions<TInput>) {
  const { type, label, schema, idField, sortBy, checkConflict } = options;
  const isOrdered = sortBy === "order";
  const router = Router();

  router.get("/", async (_req, res) => {
    const { resources } = await container.items
      .query({
        query: `SELECT * FROM c WHERE c.type = @type ORDER BY c['${sortBy}']`,
        parameters: [{ name: "@type", value: type }]
      }, { partitionKey: type })
      .fetchAll();

    res.json(resources);
  });

  if (isOrdered) {
    router.put("/order", validateBody(orderSchema), async (req, res) => {
      const saved = await reorderItems(type, req.body as string[]);

      if (!saved) {
        res.status(409).json({ error: `The ${label.toLowerCase()} list has changed since it was loaded. Reload the page and try again.` });
        return;
      }

      res.status(204).end();
    });
  }

  router.get("/:id", async (req, res) => {
    const { resource } = await container.item(req.params.id, type).read();

    if (!resource) {
      res.status(404).json({ error: `${label} "${req.params.id}" not found` });
      return;
    }

    res.json(resource);
  });

  router.post("/", validateBody(schema), async (req, res) => {
    const input = req.body as TInput;
    const id = String(input[idField]);

    const conflict = await checkConflict?.(input);

    if (conflict) {
      res.status(409).json({ errors: [conflict] });
      return;
    }

    const order = isOrdered ? { order: await getNextOrder(type) } : {};
    const { resource } = await container.items.create({ ...input, id: id, type: type, ...order });

    res.status(201).location(`${req.baseUrl}/${id}`).json(resource);
  });

  router.put("/:id", validateBody(schema), async (req, res) => {
    const input = req.body as TInput;
    const id = req.params.id;

    if (String(input[idField]) !== id) {
      res.status(400).json({ errors: [{ field: idField, message: `${idField === "slug" ? "Slug" : "Id"} can't be changed. Create a new ${label.toLowerCase()} and delete the old one instead.` }] });
      return;
    }

    const { resource: existing } = await container.item(id, type).read<{ order?: number }>();

    if (!existing) {
      res.status(404).json({ error: `${label} "${id}" not found` });
      return;
    }

    const conflict = await checkConflict?.(input, id);

    if (conflict) {
      res.status(409).json({ errors: [conflict] });
      return;
    }

    const order = isOrdered ? { order: existing.order } : {};
    const { resource } = await container.item(id, type).replace({ ...input, id: id, type: type, ...order });

    res.json(resource);
  });

  router.delete("/:id", async (req, res) => {
    await container.item(req.params.id, type).delete();
    res.status(204).end();
  });

  return router;
}