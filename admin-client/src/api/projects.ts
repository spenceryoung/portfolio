import type { Project, ProjectInput } from "../types/project";

export type FieldError = {
  field: string;
  message: string;
};

export class ApiError extends Error {
  status: number;
  fieldErrors: FieldError[];

  constructor(status: number, message: string, fieldErrors: FieldError[] = []) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers }
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(response.status, body?.error ?? `Request failed with status ${response.status}`, body?.errors ?? []);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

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