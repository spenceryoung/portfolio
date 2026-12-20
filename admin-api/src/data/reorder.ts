import { BulkOperationType, type OperationInput } from "@azure/cosmos";
import { container } from "../cosmos.ts";

export async function getNextOrder(type: string): Promise<number> {
  const { resources } = await container.items
    .query<number | null>({
      query: "SELECT VALUE MAX(c['order']) FROM c WHERE c.type = @type",
      parameters: [{ name: "@type", value: type }]
    }, { partitionKey: type })
    .fetchAll();

  return (resources[0] ?? 0) + 1;
}

export async function reorderItems(type: string, ids: string[]): Promise<boolean> {
  const { resources: currentIds } = await container.items
    .query<string>({
      query: "SELECT VALUE c.id FROM c WHERE c.type = @type",
      parameters: [{ name: "@type", value: type }]
    }, { partitionKey: type })
    .fetchAll();

  const isSameSet = ids.length === currentIds.length && new Set(ids).size === ids.length && ids.every(id => currentIds.includes(id));

  if (!isSameSet) {
    return false;
  }

  const operations = ids.map((id, index): OperationInput => ({
    operationType: BulkOperationType.Patch,
    id: id,
    resourceBody: { operations: [{ op: "set", path: "/order", value: index + 1 }] }
  }));

  const response = await container.items.batch(operations, type);

  if (response.result?.some(result => result.statusCode >= 400)) {
    throw new Error(`Reorder failed for type "${type}"`);
  }

  return true;
}