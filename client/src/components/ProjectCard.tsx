import type { Project } from "../types/project";
import { Link } from "react-router";

type ProjectCardProps = {
	project: Project;
};

export default function ProjectCard({ project }: ProjectCardProps) {
	return (
		<article className="flex flex-col rounded-2xl border border-transparent bg-zinc-950 p-6 transition-colors hover:border-zinc-700">
			<h2 className="text-xl font-semibold">{project.title}</h2>
      <p className="mt-1 font-mono text-xs text-zinc-500">{project.role}</p>
			<p className="mt-3 flex-1 text-zinc-400">{project.summary}</p>

			<ul className="mt-5 flex flex-wrap gap-2">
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
        {project.caseStudy && (
          <Link to={`/projects/${project.slug}`} className="ml-auto text-sky-400 hover:text-sky-300">
            Read case study →
          </Link>
        )}
			</div>
		</article>
	);
}