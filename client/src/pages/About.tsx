import SkillsConstellation from "../components/SkillsConstellation";
import { useApi } from "../hooks/useApi";
import type { Skill } from "../types/skill";
import WakingNotice from "../components/WakingNotice";

const strengths = ["Attention to detail", "Optimization", "Problem solving"];
const lines = "M90 110 L190 70 L250 165 L140 230 L90 110 M250 165 L365 105 L480 75 L520 190 L400 235 L250 165 M400 235 L450 340 M140 230 L160 340 L290 310 L400 235";
const stars = [
  { x: 90, y: 110 },
  { x: 190, y: 70 },
  { x: 250, y: 165 },
  { x: 140, y: 230 },
  { x: 365, y: 105 },
  { x: 480, y: 75 },
  { x: 520, y: 190 },
  { x: 400, y: 235 },
  { x: 290, y: 310 },
  { x: 160, y: 340 },
  { x: 450, y: 340 }
];

export default function About() {
  const { data: skills, loading, slow, error } = useApi<Skill[]>("/api/skills");

  return (
    <div className="grid items-start gap-12 lg:grid-cols-2">
      <section>
        <h1 className="mt-2 text-4xl font-bold">About me</h1>

        <div className="mt-6 space-y-4 text-lg leading-relaxed text-zinc-300">
          <p>I'm a full-stack developer with more than 10 years of experience. I'm most at home on the front end, but I'm just as capable on the back end, building APIs and working with data.</p>
          <p>What I enjoy most is taking business requirements and turning them into a product that's minimal but efficient. Overly complicated systems are frustrating to use, so I aim for software that does what people need without getting in their way.</p>
          <p>I'm looking for a fully remote role on a team with a well-established process, where I can keep growing my skills toward an expert level. I'm open to trying something new or continuing on the path I'm on.</p>
        </div>

        <h2 className="mt-10 font-mono text-sm uppercase tracking-wider text-sky-400">What I bring</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {strengths.map((s) => (
            <li key={s} className="rounded-lg bg-zinc-950 px-4 py-2 text-zinc-200">
              {s}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="font-mono text-sm uppercase tracking-wider text-sky-400 lg:mt-12">Skills</h2>
        {slow && (
          <div className="mt-12">
            <WakingNotice />
          </div>
        )}
        <div className="mt-4">
          {loading &&  <ConstellationSkeleton />}
          {error && (
            <p className="rounded-xl border border-red-400/30 bg-red-400/5 p-6 text-zinc-300">Couldn't load skills right now. Please try again in a moment.</p>
          )}
          {skills && (
            <SkillsConstellation skills={skills} />
          )}
        </div>
      </section>
    </div>
  );
}

function ConstellationSkeleton() {
  return (
    <div className="aspect-600/421 rounded-2xl bg-zinc-950" aria-hidden="true">
      <svg className="h-full w-full motion-safe:animate-pulse" viewBox="0 0 600 421">
        <path d={lines} fill="none" strokeWidth="1.5" className="stroke-zinc-800" />
        {stars.map((star) => (
          <circle key={`${star.x}-${star.y}`} cx={star.x} cy={star.y} r="6" className="fill-zinc-700" />
        ))}
      </svg>
    </div>
  );
}