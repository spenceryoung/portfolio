import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { app } from "../../src/app.ts";
import { container } from "../../src/cosmos.ts";
import type { FakeContainer } from "../helpers/fakeCosmos.ts";

const fake = container as unknown as FakeContainer;

describe("errorHandler", () => {
  it("returns a JSON 400 for a malformed request body", async () => {
    const response = await request(app).post("/api/projects").set("Content-Type", "application/json").send('{"slug": ');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "The request body isn't valid JSON" });
  });

  it("returns a JSON 500 without internal details for unexpected errors", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    fake.items.query.mockImplementation(() => {
      throw new Error("Connection failed: internal-detail");
    });

    const response = await request(app).get("/api/projects");

    expect(response.status).toBe(500);
    expect(response.headers["content-type"]).toMatch(/json/);
    expect(response.body.error).not.toContain("internal-detail");
    expect(console.error).toHaveBeenCalled();
  });
});