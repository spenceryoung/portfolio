import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../../api/client";
import { createProject, getProject, updateProject } from "../../api/projects";
import type { Project } from "../../types/project";
import ProjectForm from "./ProjectForm";

vi.mock("../../api/projects", () => ({
  createProject: vi.fn(),
  getProject: vi.fn(),
  updateProject: vi.fn()
}));

const storedProject: Project = {
  id: "feature-flags",
  slug: "feature-flags",
  title: "Feature Flags",
  summary: "Turn features on and off without a deploy.",
  role: "Sole developer",
  tech: ["C#", "SQL Server"],
  liveUrl: null,
  repoUrl: null,
  confidential: true,
  caseStudy: { problem: "Releases were risky.", role: "Designed and built it.", built: [{ title: "Admin UI", description: "Create and schedule flags." }], result: "Safer releases." },
  order: 1
};

function renderForm(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/projects" element={<p>Projects list</p>} />
        <Route path="/projects/new" element={<ProjectForm />} />
        <Route path="/projects/:slug" element={<ProjectForm />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("ProjectForm: creating", () => {
  it("sends cleaned-up values and returns to the list", async () => {
    const user = userEvent.setup();
    vi.mocked(createProject).mockResolvedValue(storedProject);
    renderForm("/projects/new");

    await user.type(screen.getByLabelText("Slug"), "new-project");
    await user.type(screen.getByLabelText("Title"), "New Project");
    await user.type(screen.getByLabelText("Summary"), "A summary.");
    await user.type(screen.getByLabelText("Role"), "Developer");
    await user.type(screen.getByLabelText("Tech (comma-separated)"), "C#,  SQL Server , ");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(createProject).toHaveBeenCalledWith({ slug: "new-project", title: "New Project", summary: "A summary.", role: "Developer", tech: ["C#", "SQL Server"], liveUrl: null, repoUrl: null, confidential: false, caseStudy: null });
    expect(await screen.findByText("Projects list")).toBeInTheDocument();
  });

  it("rejects an invalid slug before calling the API", async () => {
    const user = userEvent.setup();
    renderForm("/projects/new");

    await user.type(screen.getByLabelText("Slug"), "Bad Slug");
    await user.type(screen.getByLabelText("Title"), "New Project");
    await user.type(screen.getByLabelText("Summary"), "A summary.");
    await user.type(screen.getByLabelText("Role"), "Developer");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Use lowercase letters, numbers and hyphens, like feature-flags")).toBeInTheDocument();
    expect(createProject).not.toHaveBeenCalled();
  });

  it("shows the API's field errors under the matching field", async () => {
    const user = userEvent.setup();
    vi.mocked(createProject).mockRejectedValue(new ApiError(400, "Request failed", [{ field: "title", message: "Title is too long" }]));
    renderForm("/projects/new");

    await user.type(screen.getByLabelText("Slug"), "new-project");
    await user.type(screen.getByLabelText("Title"), "New Project");
    await user.type(screen.getByLabelText("Summary"), "A summary.");
    await user.type(screen.getByLabelText("Role"), "Developer");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Title is too long")).toBeInTheDocument();
    expect(screen.getByText("Fix the highlighted fields and try again.")).toBeInTheDocument();
  });

  it("requires the case study fields when a case study is included", async () => {
    const user = userEvent.setup();
    renderForm("/projects/new");

    await user.type(screen.getByLabelText("Slug"), "new-project");
    await user.type(screen.getByLabelText("Title"), "New Project");
    await user.type(screen.getByLabelText("Summary"), "A summary.");
    await user.type(screen.getByLabelText("Role"), "Developer");
    await user.click(screen.getByLabelText("Include a case study for this project"));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Problem is required")).toBeInTheDocument();
    expect(screen.getByText("Item title is required")).toBeInTheDocument();
    expect(createProject).not.toHaveBeenCalled();
  });

  it("requires at least one built item in a case study", async () => {
    const user = userEvent.setup();
    renderForm("/projects/new");

    await user.type(screen.getByLabelText("Slug"), "new-project");
    await user.type(screen.getByLabelText("Title"), "New Project");
    await user.type(screen.getByLabelText("Summary"), "A summary.");
    await user.type(screen.getByLabelText("Role"), "Developer");
    await user.click(screen.getByLabelText("Include a case study for this project"));
    await user.type(screen.getByLabelText("Problem"), "Releases were risky.");
    await user.type(screen.getByLabelText("Role on this project"), "Built it.");
    await user.type(screen.getByLabelText("Result"), "Safer releases.");
    await user.click(screen.getByRole("button", { name: "Remove item" }));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Add at least one item to what was built")).toBeInTheDocument();
    expect(createProject).not.toHaveBeenCalled();
  });
});

describe("ProjectForm: editing", () => {
  it("loads the project and keeps the case study when saving", async () => {
    const user = userEvent.setup();
    vi.mocked(getProject).mockResolvedValue(storedProject);
    vi.mocked(updateProject).mockResolvedValue(storedProject);
    renderForm("/projects/feature-flags");

    const title = await screen.findByLabelText("Title");
    expect(title).toHaveValue("Feature Flags");
    expect(screen.getByLabelText("Slug")).toBeDisabled();

    await user.clear(title);
    await user.type(title, "Feature Flags v2");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(updateProject).toHaveBeenCalledWith("feature-flags", expect.objectContaining({ title: "Feature Flags v2", tech: ["C#", "SQL Server"], confidential: true, caseStudy: storedProject.caseStudy }));
  });

  it("shows only the error when the project can't be loaded", async () => {
    vi.mocked(getProject).mockRejectedValue(new ApiError(404, 'Project "missing" not found'));
    renderForm("/projects/missing");

    expect(await screen.findByText('Project "missing" not found')).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
  });
});