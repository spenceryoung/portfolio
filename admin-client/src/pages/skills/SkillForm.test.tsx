import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../../api/client";
import { createSkill, getSkills, updateSkill } from "../../api/skills";
import type { Skill } from "../../types/skill";
import SkillForm from "./SkillForm";

vi.mock("../../api/skills", () => ({
  createSkill: vi.fn(),
  getSkills: vi.fn(),
  updateSkill: vi.fn()
}));

const storedSkills: Skill[] = [
  { id: "react", name: "React", group: "Front end", x: 300, y: 150, connectsTo: ["C#"] },
  { id: "csharp", name: "C#", group: "Back end", x: 390, y: 215 }
];

function renderForm(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/skills" element={<p>Skills list</p>} />
        <Route path="/skills/new" element={<SkillForm />} />
        <Route path="/skills/:id" element={<SkillForm />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("SkillForm: creating", () => {
  it("stores connections as skill names", async () => {
    const user = userEvent.setup();
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    vi.mocked(createSkill).mockResolvedValue(storedSkills[0]);
    renderForm("/skills/new");

    await user.type(await screen.findByLabelText("Id"), "javascript");
    await user.type(screen.getByLabelText("Name"), "JavaScript");
    await user.type(screen.getByLabelText("Group"), "Front end");
    await user.type(screen.getByLabelText("X position"), "220");
    await user.type(screen.getByLabelText("Y position"), "235");
    await user.click(screen.getByLabelText("React"));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(createSkill).toHaveBeenCalledWith({ id: "javascript", name: "JavaScript", group: "Front end", x: 220, y: 235, connectsTo: ["React"] });
    expect(await screen.findByText("Skills list")).toBeInTheDocument();
  });

  it("shows the API's duplicate-name error under the name field", async () => {
    const user = userEvent.setup();
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    vi.mocked(createSkill).mockRejectedValue(new ApiError(409, "Request failed", [{ field: "name", message: 'A skill named "react" already exists' }]));
    renderForm("/skills/new");

    await user.type(await screen.findByLabelText("Id"), "react-two");
    await user.type(screen.getByLabelText("Name"), "react");
    await user.type(screen.getByLabelText("Group"), "Front end");
    await user.type(screen.getByLabelText("X position"), "100");
    await user.type(screen.getByLabelText("Y position"), "100");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText('A skill named "react" already exists')).toBeInTheDocument();
  });

  it("rejects an invalid id before calling the API", async () => {
    const user = userEvent.setup();
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    renderForm("/skills/new");

    await user.type(await screen.findByLabelText("Id"), "Bad Id");
    await user.type(screen.getByLabelText("Name"), "JavaScript");
    await user.type(screen.getByLabelText("Group"), "Front end");
    await user.type(screen.getByLabelText("X position"), "220");
    await user.type(screen.getByLabelText("Y position"), "235");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Use lowercase letters, numbers and hyphens, like restful-apis")).toBeInTheDocument();
    expect(createSkill).not.toHaveBeenCalled();
  });

  it("requires a name before calling the API", async () => {
    const user = userEvent.setup();
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    renderForm("/skills/new");

    await user.type(await screen.findByLabelText("Id"), "javascript");
    await user.type(screen.getByLabelText("Group"), "Front end");
    await user.type(screen.getByLabelText("X position"), "220");
    await user.type(screen.getByLabelText("Y position"), "235");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Name is required")).toBeInTheDocument();
    expect(createSkill).not.toHaveBeenCalled();
  });

  it("rejects a position that isn't a whole number", async () => {
    const user = userEvent.setup();
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    renderForm("/skills/new");

    await user.type(await screen.findByLabelText("Id"), "javascript");
    await user.type(screen.getByLabelText("Name"), "JavaScript");
    await user.type(screen.getByLabelText("Group"), "Front end");
    await user.type(screen.getByLabelText("X position"), "12.5");
    await user.type(screen.getByLabelText("Y position"), "235");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Use a whole number, like 300")).toBeInTheDocument();
    expect(createSkill).not.toHaveBeenCalled();
  });
});

describe("SkillForm: editing", () => {
  it("doesn't offer the skill itself as a connection", async () => {
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    renderForm("/skills/react");

    expect(await screen.findByLabelText("C#")).toBeChecked();
    expect(screen.queryByLabelText("React")).not.toBeInTheDocument();
  });

  it("warns when a rename would break other skills' connections", async () => {
    const user = userEvent.setup();
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    renderForm("/skills/csharp");

    const name = await screen.findByLabelText("Name");
    expect(screen.queryByText(/Renaming breaks connections/)).not.toBeInTheDocument();

    await user.clear(name);
    await user.type(name, "CSharp");

    expect(screen.getByText(/Renaming breaks connections from: React/)).toBeInTheDocument();
  });

  it("shows only the error when the skill doesn't exist", async () => {
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    renderForm("/skills/missing");

    expect(await screen.findByText('Skill "missing" not found')).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
  });

  it("saves an edit with the skill's id", async () => {
    const user = userEvent.setup();
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    vi.mocked(updateSkill).mockResolvedValue(storedSkills[1]);
    renderForm("/skills/csharp");

    const x = await screen.findByLabelText("X position");
    await user.clear(x);
    await user.type(x, "400");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(updateSkill).toHaveBeenCalledWith("csharp", { id: "csharp", name: "C#", group: "Back end", x: 400, y: 215, connectsTo: null });
  });
});