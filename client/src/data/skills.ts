export type SkillGroup = "Front end" | "Back end" | "Data" | "Tools";

export type Skill = {
  name: string;
  group: SkillGroup;
  x: number;
  y: number;
};

// x/y are positions in the constellation's 600 × 380 drawing
export const skills: Skill[] = [
  { name: "HTML", group: "Front end", x: 60, y: 260 },
  { name: "CSS", group: "Front end", x: 130, y: 190 },
  { name: "JavaScript", group: "Front end", x: 220, y: 235 },
  { name: "React", group: "Front end", x: 300, y: 150 },
  { name: "C#", group: "Back end", x: 390, y: 215 },
  { name: "RESTful APIs", group: "Back end", x: 470, y: 125 },
  { name: "SQL", group: "Data", x: 420, y: 305 },
  { name: "NoSQL", group: "Data", x: 525, y: 280 },
  { name: "DevOps", group: "Tools", x: 540, y: 55 },
];

// Which stars are connected, by name
export const connections: [string, string][] = [
  ["HTML", "CSS"],
  ["CSS", "JavaScript"],
  ["JavaScript", "React"],
  ["React", "C#"],
  ["C#", "RESTful APIs"],
  ["RESTful APIs", "DevOps"],
  ["C#", "SQL"],
  ["SQL", "NoSQL"],
  ["NoSQL", "RESTful APIs"],
];