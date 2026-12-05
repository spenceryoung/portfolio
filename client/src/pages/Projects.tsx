import ProjectCard from "../components/ProjectCard";
import { projects } from "../data/projects";

export default function Projects() {
	return (
		<>
			<header className="max-w-2xl">
				<h1 className="mt-2 text-4xl font-bold">Things I've worked on</h1>
				<p className="mt-4 text-zinc-400">
					Much of my professional work lives behind company logins, so some of these are written up as case studies
					instead of linked.
				</p>
			</header>

			<div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
				{projects.map((project) => (
					<ProjectCard key={project.slug} project={project} />
				))}
			</div>
		</>
	);
}