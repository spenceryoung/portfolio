import { request } from "./client";
import type { Skill } from "../types/skill";

export function getSkills() {
  return request<Skill[]>("/skills");
}

export function getSkill(id: string) {
  return request<Skill>(`/skills/${encodeURIComponent(id)}`);
}

export function createSkill(skill: Skill) {
  return request<Skill>("/skills", { method: "POST", body: JSON.stringify(skill) });
}

export function updateSkill(id: string, skill: Skill) {
  return request<Skill>(`/skills/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(skill) });
}

export function deleteSkill(id: string) {
  return request<void>(`/skills/${encodeURIComponent(id)}`, { method: "DELETE" });
}