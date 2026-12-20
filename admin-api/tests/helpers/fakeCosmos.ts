import { vi } from "vitest";

export function createFakeContainer() {
  const itemMock = {
    read: vi.fn(),
    replace: vi.fn(),
    delete: vi.fn()
  };

  return {
    items: {
      query: vi.fn(),
      create: vi.fn(),
      batch: vi.fn()
    },
    item: vi.fn(() => itemMock),
    itemMock: itemMock
  };
}

export type FakeContainer = ReturnType<typeof createFakeContainer>;

export function queryResult<T>(resources: T[]) {
  return { fetchAll: vi.fn().mockResolvedValue({ resources: resources }) };
}