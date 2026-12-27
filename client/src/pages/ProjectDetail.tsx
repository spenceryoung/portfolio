import type { ReactNode } from "react";
import { Link, useParams } from "react-router";
import { ApiError } from "../api/client";
import { useApi } from "../hooks/useApi";
import type { Project } from "../types/project";
import NotFound from "./NotFound";
import WakingNotice from "../components/WakingNotice";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="font-mono text-sm uppercase tracking-wider text-sky-400">{title}</h2>
      <div className="mt-3 text-lg leading-relaxed text-zinc-300">{children}</div>
    </section>
  );
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, loading, slow, error } = useApi<Project>(`/api/projects/${slug}`);
  
  if (loading) {
    return (
      <div className="mx-auto max-w-3xl">
        {slow && (
          <div className="mb-6">
            <WakingNotice />
          </div>
        )}
        <div className="h-96 animate-pulse rounded-2xl bg-zinc-950" />
      </div>
    );
  }

  if (error instanceof ApiError && error.status === 404) {
    return <NotFound />;
  }

  if (error || !project) {
    return <p className="mx-auto max-w-3xl text-zinc-400">Couldn't load this project right now. Please try again in a moment.</p>;
  }

  const { caseStudy } = project;

  return (
    <article className="mx-auto max-w-3xl">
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