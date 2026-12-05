import { getMoonPhase, getMoonLitPath } from "../utils/moonPhase";
const moon = getMoonPhase(new Date());

type MoonProps = {
  x: number;
  y: number;
};

export default function MoonPhase({x, y}: MoonProps) {
  return (
    <>
      {/* Moon: tonight's real phase */}
      <g>
        <title>{`${moon.name}: ${Math.round(moon.illumination * 100)}% illuminated`}</title>
        <circle cx={x} cy={y} r="50" className="fill-zinc-200" opacity={0.15 * moon.illumination} filter="url(#home-blur)" />
        <circle cx={x} cy={y} r="30" className="fill-zinc-800" />
        <path d={getMoonLitPath(x, y, 30, moon.phase)} className="fill-zinc-200" />
      </g>
    </>
  );
}