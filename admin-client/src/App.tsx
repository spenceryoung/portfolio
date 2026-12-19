import { useEffect, useState } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes } from "react-router";
import Projects from "./pages/Projects";
import ProjectForm from "./pages/ProjectForm";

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
      <header className="mb-8 flex items-baseline justify-between border-b border-zinc-800 pb-4">
        <Link to="/projects" className="text-3xl font-bold hover:text-zinc-300">Portfolio Admin</Link>
        <p className="text-sm text-zinc-400">{apiStatus}</p>
      </header>

        <Routes>
          <Route path="/" element={<Navigate to="/projects" replace />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/new" element={<ProjectForm />} />
          <Route path="/projects/:slug" element={<ProjectForm />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}``