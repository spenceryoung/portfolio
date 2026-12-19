import { request } from "./client";
import type { Role } from "../types/role";

export function getRoles() {
  return request<Role[]>("/roles");
}

export function getRole(id: string) {
  return request<Role>(`/roles/${encodeURIComponent(id)}`);
}

export function createRole(role: Role) {
  return request<Role>("/roles", { method: "POST", body: JSON.stringify(role) });
}

export function updateRole(id: string, role: Role) {
  return request<Role>(`/roles/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(role) });
}

export function deleteRole(id: string) {
  return request<void>(`/roles/${encodeURIComponent(id)}`, { method: "DELETE" });
}