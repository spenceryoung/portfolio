import type { Skill, SkillGroup } from "../types/skill";

const groupColors: Record<SkillGroup, string> = {
  "Front end": "fill-sky-300",
  "Back end": "fill-amber-300",
  "Data": "fill-emerald-300",
  "Tools": "fill-zinc-200",
};

const groups = Object.keys(groupColors) as SkillGroup[];

// Faint background stars
const backgroundStars = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  x: Math.random() * 600,
  y: Math.random() * 380,
  r: Math.random() * 0.8 + 0.4,
}));

type SkillsConstellationProps = {
  skills: Skill[];
};

export default function SkillsConstellation({ skills }: SkillsConstellationProps) {
  const byName = new Map(skills.map((skill) => [skill.name, skill]));

  const lines = skills.flatMap((from) =>
    (from.connectsTo ?? []).flatMap((name) => {
      const to = byName.get(name);
      return to ? [{ key: `${from.id}-${to.id}`, from, to }] : [];
    }),
  );

  return (
    <div className="rounded-2xl border border-zinc-800 bg-gradient-to-b from-zinc-950 to-zinc-900 p-4">
      <svg viewBox="0 0 600 380" className="w-full" role="img" aria-label={`Skills: ${skills.map((s) => s.name).join(", ")}`}>
        <defs>
          <filter id="about-blur">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>

        {backgroundStars.map((star) => (
          <circle key={star.id} cx={star.x} cy={star.y} r={star.r} className="fill-zinc-500" />
        ))}

        {/* Constellation lines */}
        {lines.map(({ key, from, to }) => (
          <line key={key} x1={from.x} y1={from.y} x2={to.x} y2={to.y} strokeWidth="1" className="stroke-zinc-600" />
        ))}

        {/* Skill stars */}
        {skills.map((skill, i) => (
          <g key={skill.id}>
            <circle cx={skill.x} cy={skill.y} r="11" opacity="0.35" filter="url(#about-blur)" className={`${groupColors[skill.group]} motion-safe:animate-pulse`} style={{ animationDelay: `${i * 0.4}s` }} />
            <circle cx={skill.x} cy={skill.y} r="4" className={groupColors[skill.group]} />
            <text x={skill.x} y={skill.y - 16} textAnchor="middle" fontSize="17" className="fill-zinc-200 font-mono">
              {skill.name}
            </text>
          </g>
        ))}
      </svg>

      {/* Legend */}
      <ul className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-zinc-400">
        {groups.map((group) => (
          <li key={group} className="flex items-center gap-2">
            <svg width="10" height="10" aria-hidden="true">
              <circle cx="5" cy="5" r="4" className={groupColors[group]} />
            </svg>
            {group}
          </li>
        ))}
      </ul>
    </div>
  );
}