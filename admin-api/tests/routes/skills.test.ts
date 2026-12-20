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

const validSkill = { id: "react", name: "React", group: "Front end", x: 300, y: 150, connectsTo: ["C#"] };

beforeEach(() => {
  vi.clearAllMocks();
  fake.items.create.mockImplementation(async (item: unknown) => ({ resource: item }));
  fake.itemMock.replace.mockImplementation(async (item: unknown) => ({ resource: item }));
});

describe("POST /api/skills", () => {
  it("creates the skill when the name is free", async () => {
    fake.items.query.mockReturnValue(queryResult([]));

    const response = await request(app).post("/api/skills").send(validSkill);

    expect(response.status).toBe(201);
    expect(fake.items.create).toHaveBeenCalledWith(expect.objectContaining({ id: "react", type: "skill" }));
  });

  it("returns 409 on the name field when another skill has the name", async () => {
    fake.items.query.mockReturnValue(queryResult([{ id: "react-js" }]));

    const response = await request(app).post("/api/skills").send(validSkill);

    expect(response.status).toBe(409);
    expect(response.body.errors).toContainEqual(expect.objectContaining({ field: "name" }));
    expect(fake.items.create).not.toHaveBeenCalled();
  });

  it("rejects a position that isn't a whole number", async () => {
    const response = await request(app).post("/api/skills").send({ ...validSkill, x: 12.5 });

    expect(response.status).toBe(400);
    expect(response.body.errors).toContainEqual(expect.objectContaining({ field: "x" }));
  });
});

describe("PUT /api/skills/:id", () => {
  it("leaves the skill itself out of the name check", async () => {
    fake.items.query.mockReturnValue(queryResult([]));

    const response = await request(app).put("/api/skills/react").send(validSkill);

    expect(response.status).toBe(200);
    expect(fake.items.query).toHaveBeenCalledWith(expect.objectContaining({ parameters: expect.arrayContaining([{ name: "@excludeId", value: "react" }]) }), expect.anything());
  });

  it("returns 409 when renaming to another skill's name", async () => {
    fake.items.query.mockReturnValue(queryResult([{ id: "javascript" }]));

    const response = await request(app).put("/api/skills/react").send({ ...validSkill, name: "JavaScript" });

    expect(response.status).toBe(409);
    expect(fake.itemMock.replace).not.toHaveBeenCalled();
  });
});