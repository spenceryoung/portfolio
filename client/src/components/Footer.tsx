import { useEffect, useState } from "react";
import { apiGet } from "../api/client";

const links = [
  { label: "GitHub", href: "https://github.com/spenceryoung" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/spencer-y-228877b2" }
];

type ApiStatus = "checking" | "online" | "offline";
type HealthResponse = { status: string };

const statusStyles: Record<ApiStatus, { dot: string; label: string }> = {
  checking: { dot: "bg-zinc-500 animate-pulse", label: "Checking API..." },
  online: { dot: "bg-emerald-400", label: "API online" },
  offline: { dot: "bg-red-400", label: "API offline" }
};

export default function Footer() {
  const year = new Date().getFullYear();
  const [apiStatus, setApiStatus] = useState<ApiStatus>("checking");

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    apiGet<HealthResponse>("/health", controller.signal)
      .then((health) => setApiStatus(health.status === "Healthy" ? "online" : "offline"))
      .catch(() => setApiStatus("offline"))
      .finally(() => clearTimeout(timeout));

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  const status = statusStyles[apiStatus];

  return (
    <footer className="mt-24">
      {/* Ridge line: the page "ends" at a skyline */}
      <svg className="block h-10 w-full sm:h-14" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M0 60 L0 40 L90 25 L180 42 L300 12 L410 38 L520 22 L640 45 L760 18 L880 40 L1000 28 L1000 60 Z"
          className="fill-zinc-950"
        />
      </svg>

      <div className="bg-zinc-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-6 py-10 min-[900px]:flex-row min-[900px]:justify-between">
          <div className="text-center sm:text-left">
            <p className="font-mono font-bold">
              <span className="text-sky-400">&lt;</span>
              Spencer Young
              <span className="text-sky-400"> /&gt;</span>
            </p>
            <p className="mt-1 text-sm text-zinc-500">© {year} Spencer Young</p>
          </div>

          <nav className="flex gap-6">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target={link.href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-100"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col items-center gap-2">
            <a
              href="https://github.com/spenceryoung/portfolio"
              target="_blank"
              rel="noreferrer"
              className="text-sm text-zinc-500 transition-colors hover:text-zinc-300 text-center"
            >
              Built with React, TypeScript, .NET API & Cosmos DB - <span className="underline">View source</span>
            </a>

            <p className="flex items-center gap-2 text-xs text-zinc-500" role="status">
              <span className={`h-2 w-2 rounded-full ${status.dot}`} aria-hidden="true" />
              {status.label}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}