import { request } from "./client";
import type { Project, ProjectInput } from "../types/project";

export function getProjects() {
  return request<Project[]>("/projects");
}

export function getProject(slug: string) {
  return request<Project>(`/projects/${encodeURIComponent(slug)}`);
}

export function createProject(project: ProjectInput) {
  return request<Project>("/projects", { method: "POST", body: JSON.stringify(project) });
}

export function updateProject(slug: string, project: ProjectInput) {
  return request<Project>(`/projects/${encodeURIComponent(slug)}`, { method: "PUT", body: JSON.stringify(project) });
}

export function deleteProject(slug: string) {
  return request<void>(`/projects/${encodeURIComponent(slug)}`, { method: "DELETE" });
}

export function saveProjectOrder(slugs: string[]) {
  return request<void>("/projects/order", { method: "PUT", body: JSON.stringify(slugs) });
}