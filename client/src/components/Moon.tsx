type MoonProps = {
  x: number;
  y: number;
};

export default function Moon({ x, y }: MoonProps) {
  return (
    <g>
      <defs>
        <filter id="moon-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <circle cx={x} cy={y} r={50} className="fill-zinc-200" opacity="0.15" filter="url(#moon-glow)" />
      <circle cx={x} cy={y} r={30} className="fill-zinc-200" />
    </g>
  );
}