import { useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, NavLink, Route, Routes } from "react-router";
import ProjectForm from "./pages/projects/ProjectForm";
import Projects from "./pages/projects/Projects";
import RoleForm from "./pages/roles/RoleForm";
import Roles from "./pages/roles/Roles";
import SkillForm from "./pages/skills/SkillForm";
import Skills from "./pages/skills/Skills";

function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? "font-medium text-zinc-100" : "text-zinc-400 hover:text-zinc-200";
}

export default function App() {
  const [apiStatus, setApiStatus] = useState("Checking API...");

  useEffect(() => {
    fetch("/api/health")
      .then(response => setApiStatus(response.ok ? "API connected" : "API not reachable. Is admin-api running?"))
      .catch(() => setApiStatus("API not reachable. Is admin-api running?"));
  }, []);

  return (
    <BrowserRouter>
      <main className="mx-auto max-w-4xl p-8">
      <header className="mb-8 border-b border-zinc-800 pb-4">
        <div className="flex items-baseline justify-between">
          <Link to="/projects" className="text-3xl font-bold hover:text-zinc-300">Portfolio Admin</Link>
          <p className="text-sm text-zinc-400">{apiStatus}</p>
        </div>

        <nav className="mt-4 flex gap-6">
          <NavLink to="/projects" className={navLinkClass}>Projects</NavLink>
          <NavLink to="/roles" className={navLinkClass}>Experience</NavLink>
          <NavLink to="/skills" className={navLinkClass}>Skills</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/new" element={<ProjectForm />} />
        <Route path="/projects/:slug" element={<ProjectForm />} />
        <Route path="/roles" element={<Roles />} />
        <Route path="/roles/new" element={<RoleForm />} />
        <Route path="/roles/:id" element={<RoleForm />} />
        <Route path="/skills" element={<Skills />} />
        <Route path="/skills/new" element={<SkillForm />} />
        <Route path="/skills/:id" element={<SkillForm />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Routes>
      </main>
    </BrowserRouter>
  );
}