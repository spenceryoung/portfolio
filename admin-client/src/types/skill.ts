export type Skill = {
  id: string;
  name: string;
  group: string;
  x: number;
  y: number;
  connectsTo?: string[] | null; // skill names, not ids
};