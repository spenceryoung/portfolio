import { vi } from "vitest";

vi.mock("../../src/cosmos.ts", async () => {
  const { createFakeContainer } = await import("./fakeCosmos.ts");
  return { container: createFakeContainer(), verifyCosmosConnection: vi.fn() };
});