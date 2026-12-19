export type Role = {
  id: string;
  title: string;
  organization: string;
  location: string;
  remote?: boolean;
  start: string;
  end: string;
  highlights: string[];
  tech: string[];
  projectSlugs?: string[] | null;
  order: number;
};