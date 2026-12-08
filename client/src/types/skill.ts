export type SkillGroup = "Front end" | "Back end" | "Data" | "Tools";

export type Skill = {
  id: string;
  name: string;
  group: SkillGroup;
  x: number;
  y: number;
  connectsTo?: string[];
};