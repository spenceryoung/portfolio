import { ErrorResponse } from "@azure/cosmos";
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

const storedProject = { id: "feature-flags", type: "project", slug: "feature-flags", title: "Feature Flags", summary: "Turn features on and off without a deploy.", role: "Sole developer", tech: ["C#"], confidential: false, order: 1 };

const validInput = { slug: "new-project", title: "New Project", summary: "A test project.", role: "Developer", tech: ["Node"] };

function cosmosError(code: number) {
  return Object.assign(new ErrorResponse(`Cosmos error ${code}`), { code: code });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /api/projects", () => {
  it("returns the projects from Cosmos", async () => {
    fake.items.query.mockReturnValue(queryResult([storedProject]));

    const response = await request(app).get("/api/projects");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([storedProject]);
  });
});

describe("GET /api/projects/:slug", () => {
  it("returns the project when it exists", async () => {
    fake.itemMock.read.mockResolvedValue({ resource: storedProject });

    const response = await request(app).get("/api/projects/feature-flags");

    expect(response.status).toBe(200);
    expect(fake.item).toHaveBeenCalledWith("feature-flags", "project");
  });

  it("returns 404 when the project doesn't exist", async () => {
    fake.itemMock.read.mockResolvedValue({ resource: undefined });

    const response = await request(app).get("/api/projects/missing");

    expect(response.status).toBe(404);
  });
});

describe("POST /api/projects", () => {
  it("rejects an invalid slug without writing anything", async () => {
    const response = await request(app).post("/api/projects").send({ ...validInput, slug: "Bad Slug" });

    expect(response.status).toBe(400);
    expect(response.body.errors).toContainEqual(expect.objectContaining({ field: "slug" }));
    expect(fake.items.create).not.toHaveBeenCalled();
  });

  it("creates the project at the end of the list", async () => {
    fake.items.query.mockReturnValue(queryResult([6]));
    fake.items.create.mockImplementation(async (item: unknown) => ({ resource: item }));

    const response = await request(app).post("/api/projects").send(validInput);

    expect(response.status).toBe(201);
    expect(response.headers.location).toBe("/api/projects/new-project");
    expect(fake.items.create).toHaveBeenCalledWith(expect.objectContaining({ id: "new-project", type: "project", order: 7 }));
  });

  it("returns 409 when the slug already exists", async () => {
    fake.items.query.mockReturnValue(queryResult([6]));
    fake.items.create.mockRejectedValue(cosmosError(409));

    const response = await request(app).post("/api/projects").send(validInput);

    expect(response.status).toBe(409);
  });
});

describe("PUT /api/projects/:slug", () => {
  it("rejects a changed slug", async () => {
    const response = await request(app).put("/api/projects/feature-flags").send(validInput);

    expect(response.status).toBe(400);
    expect(fake.itemMock.replace).not.toHaveBeenCalled();
  });

  it("keeps the existing order when updating", async () => {
    fake.itemMock.read.mockResolvedValue({ resource: storedProject });
    fake.itemMock.replace.mockImplementation(async (item: unknown) => ({ resource: item }));

    const response = await request(app).put("/api/projects/feature-flags").send({ ...validInput, slug: "feature-flags" });

    expect(response.status).toBe(200);
    expect(fake.itemMock.replace).toHaveBeenCalledWith(expect.objectContaining({ order: 1 }));
  });
});

describe("PUT /api/projects/order", () => {
  it("saves the new order in one batch", async () => {
    fake.items.query.mockReturnValue(queryResult(["feature-flags", "change-management"]));
    fake.items.batch.mockResolvedValue({ result: [{ statusCode: 200 }, { statusCode: 200 }] });

    const response = await request(app).put("/api/projects/order").send(["change-management", "feature-flags"]);

    expect(response.status).toBe(204);
    expect(fake.items.batch).toHaveBeenCalledTimes(1);
  });

  it("returns 409 when the list doesn't match what's stored", async () => {
    fake.items.query.mockReturnValue(queryResult(["feature-flags", "change-management"]));

    const response = await request(app).put("/api/projects/order").send(["feature-flags"]);

    expect(response.status).toBe(409);
    expect(fake.items.batch).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/projects/:slug", () => {
  it("returns 204 after deleting", async () => {
    fake.itemMock.delete.mockResolvedValue({});

    const response = await request(app).delete("/api/projects/feature-flags");

    expect(response.status).toBe(204);
  });

  it("returns 404 when the project doesn't exist", async () => {
    fake.itemMock.delete.mockRejectedValue(cosmosError(404));

    const response = await request(app).delete("/api/projects/missing");

    expect(response.status).toBe(404);
  });
});