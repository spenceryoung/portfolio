import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { deleteRole, getRoles, saveRoleOrder } from "../../api/roles";
import type { Role } from "../../types/role";
import Roles from "./Roles";

vi.mock("../../api/roles", () => ({
  deleteRole: vi.fn(),
  getRoles: vi.fn(),
  saveRoleOrder: vi.fn()
}));

const storedRoles: Role[] = [
  { id: "current-role", title: "Software Engineer", organization: "Acme", location: "Remote", remote: true, start: "2017", end: "2026", highlights: [], tech: [], order: 1 },
  { id: "first-role", title: "Junior Developer", organization: "Startup", location: "Boulder, CO", remote: false, start: "2014", end: "2015", highlights: [], tech: [], order: 2 }
];

function renderList() {
  render(
    <MemoryRouter>
      <Roles />
    </MemoryRouter>
  );
}

function rowTitles() {
  return screen.getAllByRole("listitem").map(row => within(row).getByText(/^\d+\./).textContent);
}

describe("Roles: reordering", () => {
  it("disables moving the first role up and the last role down", async () => {
    vi.mocked(getRoles).mockResolvedValue(storedRoles);
    renderList();

    expect(await screen.findByRole("button", { name: "Move Software Engineer at Acme up" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Move Junior Developer at Startup down" })).toBeDisabled();
  });

  it("restores the saved order on cancel without saving", async () => {
    const user = userEvent.setup();
    vi.mocked(getRoles).mockResolvedValue(storedRoles);
    renderList();

    await user.click(await screen.findByRole("button", { name: "Move Software Engineer at Acme down" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(rowTitles()).toEqual(["1. Software Engineer", "2. Junior Developer"]);
    expect(saveRoleOrder).not.toHaveBeenCalled();
  });

  it("saves the new order using role ids", async () => {
    const user = userEvent.setup();
    vi.mocked(getRoles).mockResolvedValue(storedRoles);
    vi.mocked(saveRoleOrder).mockResolvedValue(undefined);
    renderList();

    expect(await screen.findByText("Acme · 2017–2026")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Move Software Engineer at Acme down" }));
    await user.click(screen.getByRole("button", { name: "Save order" }));

    expect(saveRoleOrder).toHaveBeenCalledWith(["first-role", "current-role"]);
    await waitFor(() => expect(screen.queryByText(/The order has changed/)).not.toBeInTheDocument());
  });
});

describe("Roles: deleting", () => {
  it("deletes the role after you confirm", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(getRoles).mockResolvedValue(storedRoles);
    vi.mocked(deleteRole).mockResolvedValue(undefined);
    renderList();

    await user.click(await screen.findByRole("button", { name: "Delete Software Engineer at Acme" }));

    expect(confirm).toHaveBeenCalledWith(expect.stringContaining("at Acme"));
    expect(deleteRole).toHaveBeenCalledWith("current-role");
    await waitFor(() => expect(rowTitles()).toEqual(["1. Junior Developer"]));
  });

  it("does nothing when you cancel the dialog", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(false);
    vi.mocked(getRoles).mockResolvedValue(storedRoles);
    renderList();

    await user.click(await screen.findByRole("button", { name: "Delete Software Engineer at Acme" }));

    expect(deleteRole).not.toHaveBeenCalled();
    expect(rowTitles()).toEqual(["1. Software Engineer", "2. Junior Developer"]);
  });
});