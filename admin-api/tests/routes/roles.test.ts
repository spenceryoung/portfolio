import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "../../src/app.ts";
import { container } from "../../src/cosmos.ts";
import { queryResult, type FakeContainer } from "../helpers/fakeCosmos.ts";

vi.mock("../../src/cosmos.ts", async () => {
  const { createFakeContainer } = await import("../helpers/fakeCosmos.ts");
  return { container: createFakeContainer(), verifyCosmosConnection: vi.fn() };
});

const fake = container as unknown as FakeContainer;

const validRole = { id: "new-role", title: "Developer", organization: "Acme", location: "Remote", remote: true, start: "2020", end: "Present", highlights: ["Built things."], tech: ["Node"] };

beforeEach(() => {
  vi.clearAllMocks();
  fake.items.query.mockReturnValue(queryResult([3]));
  fake.items.create.mockImplementation(async (item: unknown) => ({ resource: item }));
});

describe("POST /api/roles: years", () => {
  it("accepts a four-digit start and Present as the end", async () => {
    const response = await request(app).post("/api/roles").send(validRole);

    expect(response.status).toBe(201);
  });

  it("rejects a start that isn't a year", async () => {
    const response = await request(app).post("/api/roles").send({ ...validRole, start: "Spring 2020" });

    expect(response.status).toBe(400);
    expect(response.body.errors).toContainEqual(expect.objectContaining({ field: "start" }));
  });

  it("rejects an end that isn't a year or Present", async () => {
    const response = await request(app).post("/api/roles").send({ ...validRole, end: "present" });

    expect(response.status).toBe(400);
    expect(response.body.errors).toContainEqual(expect.objectContaining({ field: "end" }));
  });

  it("rejects an end year before the start year", async () => {
    const response = await request(app).post("/api/roles").send({ ...validRole, start: "2020", end: "2019" });

    expect(response.status).toBe(400);
    expect(response.body.errors).toContainEqual(expect.objectContaining({ field: "end", message: "End can't be before start" }));
    expect(fake.items.create).not.toHaveBeenCalled();
  });
});

describe("POST /api/roles: stored values", () => {
  it("defaults remote to false when it's left out", async () => {
    const { remote: _remote, ...withoutRemote } = validRole;

    await request(app).post("/api/roles").send(withoutRemote);

    expect(fake.items.create).toHaveBeenCalledWith(expect.objectContaining({ remote: false }));
  });

  it("adds the role at the end of the list", async () => {
    await request(app).post("/api/roles").send(validRole);

    expect(fake.items.create).toHaveBeenCalledWith(expect.objectContaining({ type: "role", order: 4 }));
  });
});