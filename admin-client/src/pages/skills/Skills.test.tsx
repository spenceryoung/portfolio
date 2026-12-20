import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { deleteSkill, getSkills } from "../../api/skills";
import type { Skill } from "../../types/skill";
import Skills from "./Skills";

vi.mock("../../api/skills", () => ({
  deleteSkill: vi.fn(),
  getSkills: vi.fn()
}));

const storedSkills: Skill[] = [
  { id: "csharp", name: "C#", group: "Back end", x: 390, y: 215 },
  { id: "react", name: "React", group: "Front end", x: 300, y: 150, connectsTo: ["C#"] }
];

function renderList() {
  render(
    <MemoryRouter>
      <Skills />
    </MemoryRouter>
  );
}

describe("Skills: deleting", () => {
  it("names the skills that still connect to the one being deleted", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    renderList();

    await user.click(await screen.findByRole("button", { name: "Delete C#" }));

    expect(confirm).toHaveBeenCalledWith(expect.stringContaining("These skills still connect to it: React"));
    expect(deleteSkill).not.toHaveBeenCalled();
  });

  it("deletes the skill after you confirm", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(getSkills).mockResolvedValue(storedSkills);
    vi.mocked(deleteSkill).mockResolvedValue(undefined);
    renderList();

    await user.click(await screen.findByRole("button", { name: "Delete React" }));

    expect(deleteSkill).toHaveBeenCalledWith("react");
    await waitFor(() => expect(screen.queryByText("React")).not.toBeInTheDocument());
  });
});