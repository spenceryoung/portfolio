export type BuiltItem = {
  title: string;
  description: string;
};

export type CaseStudy = {
  problem: string;
  role: string;
  built: BuiltItem[];
  result: string;
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  role: string;
  tech: string[];
  liveUrl?: string | null;
  repoUrl?: string | null;
  confidential: boolean;
  caseStudy?: CaseStudy | null;
  order: number;
};

export type ProjectInput = Omit<Project, "id" | "order">;