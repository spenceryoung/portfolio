import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { deleteProject, getProjects, saveProjectOrder } from "../../api/projects";
import type { Project } from "../../types/project";
import Projects from "./Projects";

vi.mock("../../api/projects", () => ({
  deleteProject: vi.fn(),
  getProjects: vi.fn(),
  saveProjectOrder: vi.fn()
}));

function makeProject(slug: string, title: string, order: number): Project {
  return { id: slug, slug: slug, title: title, summary: "Summary.", role: "Developer", tech: ["C#"], confidential: false, order: order };
}

const storedProjects = [makeProject("feature-flags", "Feature Flags", 1), makeProject("change-management", "Change Management", 2)];

function renderList() {
  render(
    <MemoryRouter>
      <Projects />
    </MemoryRouter>
  );
}

function rowTitles() {
  return screen.getAllByRole("listitem").map(row => within(row).getByText(/^\d+\./).textContent);
}

describe("Projects: reordering", () => {
  it("disables moving the first item up and the last item down", async () => {
    vi.mocked(getProjects).mockResolvedValue(storedProjects);
    renderList();

    expect(await screen.findByRole("button", { name: "Move Feature Flags up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move Change Management down" })).toBeDisabled();
  });

  it("restores the saved order on cancel without saving", async () => {
    const user = userEvent.setup();
    vi.mocked(getProjects).mockResolvedValue(storedProjects);
    renderList();

    await user.click(await screen.findByRole("button", { name: "Move Feature Flags down" }));
    expect(rowTitles()).toEqual(["1. Change Management", "2. Feature Flags"]);

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(rowTitles()).toEqual(["1. Feature Flags", "2. Change Management"]);
    expect(saveProjectOrder).not.toHaveBeenCalled();
  });

  it("saves the new order and hides the save bar", async () => {
    const user = userEvent.setup();
    vi.mocked(getProjects).mockResolvedValue(storedProjects);
    vi.mocked(saveProjectOrder).mockResolvedValue(undefined);
    renderList();

    await user.click(await screen.findByRole("button", { name: "Move Feature Flags down" }));
    expect(screen.getByText("The order has changed. Save it to update your live site.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save order" }));

    expect(saveProjectOrder).toHaveBeenCalledWith(["change-management", "feature-flags"]);
    await waitFor(() => expect(screen.queryByText(/The order has changed/)).not.toBeInTheDocument());
  });
});

describe("Projects: deleting", () => {
  it("deletes the project after you confirm", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(getProjects).mockResolvedValue(storedProjects);
    vi.mocked(deleteProject).mockResolvedValue(undefined);
    renderList();

    await user.click(await screen.findByRole("button", { name: "Delete Feature Flags" }));

    expect(deleteProject).toHaveBeenCalledWith("feature-flags");
    await waitFor(() => expect(rowTitles()).toEqual(["1. Change Management"]));
  });

  it("does nothing when you cancel the dialog", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    vi.mocked(getProjects).mockResolvedValue(storedProjects);
    renderList();

    await user.click(await screen.findByRole("button", { name: "Delete Feature Flags" }));

    expect(deleteProject).not.toHaveBeenCalled();
    expect(rowTitles()).toEqual(["1. Feature Flags", "2. Change Management"]);
  });
});