import type { ReactNode } from "react";
import { Link, useParams } from "react-router";
import { ApiError } from "../api/client";
import { useApi } from "../hooks/useApi";
import type { Project } from "../types/project";
import NotFound from "./NotFound";
import WakingNotice from "../components/WakingNotice";

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, loading, slow, error } = useApi<Project>(`/api/projects/${slug}`);
  
  if (loading) {
    return (
      <div>
        {slow && (
          <div className="mb-6">
            <WakingNotice />
          </div>
        )}
        <CaseStudySkeleton />
      </div>
    );
  }

  if (error instanceof ApiError && error.status === 404) {
    return <NotFound />;
  }

  if (error || !project) {
    return <p className="text-zinc-400">Couldn't load this project right now. Please try again in a moment.</p>;
  }

  const { caseStudy } = project;

  return (
    <article>
      <Link to="/projects" className="text-sm text-zinc-400 transition-colors hover:text-zinc-100">
        ← All projects
      </Link>

      <header className="mt-8">
        <h1 className="mt-2 text-4xl font-bold">{project.title}</h1>
        <p className="mt-2 font-mono text-sm text-zinc-500">{project.role}</p>

        <ul className="mt-6 flex flex-wrap gap-2">
          {project.tech.map((t) => (
            <li key={t} className="rounded-full bg-zinc-800 px-3 py-1 font-mono text-xs text-zinc-300">
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex items-center gap-4 text-sm font-semibold">
          {project.confidential && (
            <span className="rounded-md border border-amber-400/40 px-2.5 py-1 text-xs font-medium text-amber-300">
              Private client work
            </span>
          )}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="text-sky-400 hover:text-sky-300">
              Live site ↗
            </a>
          )}
          {project.repoUrl && (
            <a href={project.repoUrl} target="_blank" rel="noreferrer" className="text-sky-400 hover:text-sky-300">
              Source ↗
            </a>
          )}
        </div>
      </header>

      {caseStudy ? (
        <>
          <Section title="The problem">
            <p className="whitespace-pre-line">{caseStudy.problem}</p>
          </Section>

          <Section title="My role">
            <p className="whitespace-pre-line">{caseStudy.role}</p>
          </Section>

          <Section title="What was built">
            <div className="grid gap-4 sm:grid-cols-2">
              {caseStudy.built.map((item) => (
                <div key={item.title} className="rounded-xl bg-zinc-950 p-5">
                  <h3 className="font-semibold text-zinc-100">{item.title}</h3>
                  <p className="whitespace-pre-line mt-2 text-base text-zinc-400">{item.description}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="The result">
            <p className="whitespace-pre-line">{caseStudy.result}</p>
          </Section>
        </>
      ) : (
        <Section title="Overview">
          <p className="whitespace-pre-line">{project.summary}</p>
        </Section>
      )}
    </article>
  );
}

function CaseStudySkeleton() {
  return (
    <div className="rounded-2xl bg-zinc-950 p-6 motion-safe:animate-pulse sm:p-8" aria-hidden="true">
      {/* Title and role */}
      <div className="h-8 w-64 max-w-full rounded bg-zinc-800" />
      <div className="mt-4 h-4 w-32 rounded bg-zinc-800" />

      {/* Tech tags */}
      <div className="mt-6 flex flex-wrap gap-2">
        <div className="h-6 w-16 rounded-full bg-zinc-800" />
        <div className="h-6 w-24 rounded-full bg-zinc-800" />
        <div className="h-6 w-20 rounded-full bg-zinc-800" />
        <div className="h-6 w-14 rounded-full bg-zinc-800" />
      </div>

      {/* Links */}
      <div className="mt-6 flex gap-4">
        <div className="h-4 w-16 rounded bg-zinc-800" />
        <div className="h-4 w-14 rounded bg-zinc-800" />
      </div>

      {/* The problem */}
      <div className="mt-12 h-6 w-36 rounded bg-zinc-800" />
      <div className="mt-5 space-y-3">
        <div className="h-4 rounded bg-zinc-800" />
        <div className="h-4 w-11/12 rounded bg-zinc-800" />
        <div className="h-4 w-2/3 rounded bg-zinc-800" />
      </div>

      {/* What was built */}
      <div className="mt-12 h-6 w-40 rounded bg-zinc-800" />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {[1, 2].map((n) => (
          <div key={n} className="rounded-xl border border-zinc-800 p-5">
            <div className="h-5 w-32 rounded bg-zinc-800" />
            <div className="mt-4 space-y-3">
              <div className="h-4 rounded bg-zinc-800" />
              <div className="h-4 w-3/4 rounded bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="font-mono text-sm uppercase tracking-wider text-sky-400">{title}</h2>
      <div className="mt-3 text-lg leading-relaxed text-zinc-300">{children}</div>
    </section>
  );
}