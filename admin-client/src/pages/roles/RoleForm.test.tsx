import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../../api/client";
import { getProjects } from "../../api/projects";
import { createRole, getRole, updateRole } from "../../api/roles";
import type { Project } from "../../types/project";
import type { Role } from "../../types/role";
import RoleForm from "./RoleForm";

vi.mock("../../api/roles", () => ({
  createRole: vi.fn(),
  getRole: vi.fn(),
  updateRole: vi.fn()
}));

vi.mock("../../api/projects", () => ({
  getProjects: vi.fn()
}));

const projects: Project[] = [
  { id: "feature-flags", slug: "feature-flags", title: "Feature Flags", summary: "Summary.", role: "Developer", tech: ["C#"], confidential: false, order: 1 },
  { id: "change-management", slug: "change-management", title: "Change Management", summary: "Summary.", role: "Developer", tech: ["C#"], confidential: false, order: 2 }
];

const storedRole: Role = { id: "dragon-dev", title: "Junior Developer", organization: "Dragon Dev", location: "Boulder, CO", start: "2014", end: "2015", highlights: ["Built intake forms.", "Worked on a scheduling app."], tech: ["VB.NET"], projectSlugs: ["feature-flags"], order: 3 };

function renderForm(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/roles" element={<p>Roles list</p>} />
        <Route path="/roles/new" element={<RoleForm />} />
        <Route path="/roles/:id" element={<RoleForm />} />
      </Routes>
    </MemoryRouter>
  );
}

async function fillRequiredFields(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Id"), "new-role");
  await user.type(screen.getByLabelText("Title"), "Developer");
  await user.type(screen.getByLabelText("Organization"), "Acme");
  await user.type(screen.getByLabelText("Location"), "Remote");
  await user.type(screen.getByLabelText("Start"), "2020");
  await user.type(screen.getByLabelText("End"), "Present");
}

describe("RoleForm: creating", () => {
  it("sends highlights, tech and related projects as lists", async () => {
    const user = userEvent.setup();
    vi.mocked(getProjects).mockResolvedValue(projects);
    vi.mocked(createRole).mockResolvedValue({ ...storedRole, id: "new-role" });
    renderForm("/roles/new");

    await fillRequiredFields(user);
    await user.click(screen.getByLabelText("Remote"));
    await user.type(screen.getByLabelText("Highlights (one per line)"), "Built things.{Enter}{Enter}Shipped things.");
    await user.type(screen.getByLabelText("Tech (comma-separated)"), "Node, React");
    await user.click(await screen.findByLabelText("Feature Flags"));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(createRole).toHaveBeenCalledWith({ id: "new-role", title: "Developer", organization: "Acme", location: "Remote", remote: true, start: "2020", end: "Present", highlights: ["Built things.", "Shipped things."], tech: ["Node", "React"], projectSlugs: ["feature-flags"] });
    expect(await screen.findByText("Roles list")).toBeInTheDocument();
  });

  it("shows the API's year errors under the matching field", async () => {
    const user = userEvent.setup();
    vi.mocked(getProjects).mockResolvedValue(projects);
    vi.mocked(createRole).mockRejectedValue(new ApiError(400, "Request failed", [{ field: "end", message: "End can't be before start" }]));
    renderForm("/roles/new");

    await fillRequiredFields(user);
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("End can't be before start")).toBeInTheDocument();
  });

  it("rejects an invalid id before calling the API", async () => {
    const user = userEvent.setup();
    vi.mocked(getProjects).mockResolvedValue(projects);
    renderForm("/roles/new");

    await fillRequiredFields(user);
    await user.clear(screen.getByLabelText("Id"));
    await user.type(screen.getByLabelText("Id"), "Bad Id");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Use lowercase letters, numbers and hyphens, like dragon-dev")).toBeInTheDocument();
    expect(createRole).not.toHaveBeenCalled();
  });

  it("rejects a start that isn't a four-digit year", async () => {
    const user = userEvent.setup();
    vi.mocked(getProjects).mockResolvedValue(projects);
    renderForm("/roles/new");

    await fillRequiredFields(user);
    await user.clear(screen.getByLabelText("Start"));
    await user.type(screen.getByLabelText("Start"), "Spring 2020");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("Use a four-digit year, like 2017")).toBeInTheDocument();
    expect(createRole).not.toHaveBeenCalled();
  });

  it("rejects an end year before the start year", async () => {
    const user = userEvent.setup();
    vi.mocked(getProjects).mockResolvedValue(projects);
    renderForm("/roles/new");

    await fillRequiredFields(user);
    await user.clear(screen.getByLabelText("End"));
    await user.type(screen.getByLabelText("End"), "2019");
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("End can't be before start")).toBeInTheDocument();
    expect(createRole).not.toHaveBeenCalled();
  });
});

describe("RoleForm: editing", () => {
  it("loads a role with no remote field as not remote, and keeps its values", async () => {
    vi.mocked(getProjects).mockResolvedValue(projects);
    vi.mocked(getRole).mockResolvedValue(storedRole);
    renderForm("/roles/dragon-dev");

    expect(await screen.findByLabelText("Title")).toHaveValue("Junior Developer");
    expect(screen.getByLabelText("Id")).toBeDisabled();
    expect(screen.getByLabelText("Remote")).not.toBeChecked();
    expect(screen.getByLabelText("Highlights (one per line)")).toHaveValue("Built intake forms.\nWorked on a scheduling app.");
    expect(await screen.findByLabelText("Feature Flags")).toBeChecked();
  });

  it("saves remote as false and removes an unchecked related project", async () => {
    const user = userEvent.setup();
    vi.mocked(getProjects).mockResolvedValue(projects);
    vi.mocked(getRole).mockResolvedValue(storedRole);
    vi.mocked(updateRole).mockResolvedValue(storedRole);
    renderForm("/roles/dragon-dev");

    await user.click(await screen.findByLabelText("Feature Flags"));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(updateRole).toHaveBeenCalledWith("dragon-dev", expect.objectContaining({ remote: false, projectSlugs: null, highlights: ["Built intake forms.", "Worked on a scheduling app."] }));
  });

  it("shows only the error when the role can't be loaded", async () => {
    vi.mocked(getProjects).mockResolvedValue(projects);
    vi.mocked(getRole).mockRejectedValue(new ApiError(404, 'Role "missing" not found'));
    renderForm("/roles/missing");

    expect(await screen.findByText('Role "missing" not found')).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
  });
});