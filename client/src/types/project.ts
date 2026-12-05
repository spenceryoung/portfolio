export type Project = {
	slug: string;
	title: string;
	summary: string;
	role: string;
	tech: string[];
	liveUrl?: string;
	repoUrl?: string;
	confidential?: boolean;
	caseStudy?: {
		problem: string;
		role: string;
		built: { title: string; description: string }[];
		result: string;
	};
};