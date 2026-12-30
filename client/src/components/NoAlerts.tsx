import Moon from "./Moon";

// Static scene data: created once, outside the component.
const stars = Array.from({ length: 110 }, (_, i) => ({
  id: i,
  x: Math.random() * 1000,
  y: Math.random() * 235,
  r: Math.random() * 0.9 + 0.4,
  opacity: 0.4 + Math.random() * 0.6,
}));

// Horizontal streaks under the moon: its reflection on the water
const moonGlints = Array.from({ length: 9 }, (_, i) => ({
  id: i,
  x: 740 + (i % 2 === 0 ? -1 : 1) * i * 1.5,
  y: 257 + i * 7.5,
  width: 26 + i * 6,
  opacity: 0.75 - i * 0.055,
}));

const dockEnd = 480;
const pilingStrokeWidth = 3.5;
const pilingSpacing = 40;
const pilingCount = 12;
const pilings = Array.from(
  { length: pilingCount },
  (_, i) => dockEnd - pilingStrokeWidth / 2 - (pilingCount - 1) * pilingSpacing + i * pilingSpacing,
);
const pavilionShift = pilings[pilings.length - 1] - 510;
const pavilionLeftPost = pilings[pilings.length - 3];
const pavilionLeftPostLocal = pavilionLeftPost - pavilionShift;
const pavilionPeak = (pavilionLeftPostLocal + 510) / 2;

const pierLamps = [60, 180, 300];

// x and y are where each stalk meets the dune, and lean is how far the top bends over
const seaOats = [
  { x: 838, y: 334, height: 72, lean: 20 },
  { x: 856, y: 328, height: 98, lean: 28 },
  { x: 872, y: 324, height: 80, lean: 18 },
  { x: 896, y: 316, height: 112, lean: 32 },
  { x: 912, y: 312, height: 88, lean: 22 },
  { x: 936, y: 306, height: 104, lean: 26 },
  { x: 958, y: 304, height: 78, lean: 20 },
];

const wetSand = "M0 338 C180 326 340 346 520 334 C700 322 840 336 1000 326 L1000 400 L0 400 Z";
const drySand = "M0 356 C200 344 360 364 540 352 C660 346 740 350 800 344 C860 334 920 304 1000 302 L1000 400 L0 400 Z";
const dune = "M690 400 C770 378 820 340 880 322 C930 306 970 302 1000 304 L1000 400 Z";

export default function NoAlerts() {
  return (
    <div className="relative h-96 overflow-hidden rounded-2xl bg-zinc-950 sm:h-120">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 400" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="beach-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#09090b" />
            <stop offset="60%" stopColor="#101a2e" />
            <stop offset="100%" stopColor="#24344d" />
          </linearGradient>
          <linearGradient id="beach-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1b2a40" />
            <stop offset="100%" stopColor="#0d1723" />
          </linearGradient>
          <linearGradient id="beach-sand" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4a4d57" />
            <stop offset="100%" stopColor="#1f2026" />
          </linearGradient>
          <linearGradient id="beach-dune" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b3e48" />
            <stop offset="100%" stopColor="#15161a" />
          </linearGradient>
          <radialGradient id="beach-lamplight">
            <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#fcd34d" stopOpacity="0" />
          </radialGradient>
          <filter id="beach-soft" x="-20%" y="-100%" width="140%" height="300%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {/* Sky */}
        <rect width="1000" height="250" fill="url(#beach-sky)" />
        {stars.map((star) => (
          <circle key={star.id} cx={star.x} cy={star.y} r={star.r} className="fill-zinc-200" opacity={star.opacity} />
        ))}

        {/* The International Space Station: a steady light crossing the sky */}
        <circle r="2" className="fill-white opacity-0 motion-safe:animate-station" />

        {/* Moon */}
        <g transform="translate(740 165)">
          <Moon x={0} y={0} />
        </g>

        {/* Thin clouds */}
        <g className="fill-slate-400" opacity="0.16" filter="url(#beach-soft)">
          <ellipse cx="620" cy="196" rx="110" ry="5" />
          <ellipse cx="920" cy="212" rx="95" ry="5" />
          <ellipse cx="230" cy="186" rx="130" ry="5" />
        </g>

        {/* Gulf */}
        <rect y="250" width="1000" height="100" fill="url(#beach-water)" />
        {moonGlints.map((glint) => (
          <line
            key={glint.id}
            x1={glint.x - glint.width / 2}
            x2={glint.x + glint.width / 2}
            y1={glint.y}
            y2={glint.y}
            strokeWidth="2.5"
            strokeLinecap="round"
            className="stroke-zinc-200 motion-safe:animate-pulse"
            opacity={glint.opacity}
            style={{ animationDuration: "4s", animationDelay: `${glint.id * 0.4}s` }}
          />
        ))}

        {/* Fishing pier */}
        <g className="fill-zinc-950 stroke-zinc-950">
          <rect x="0" y="226" width={dockEnd} height="5" />
          <path d={`M0 216 L${dockEnd} 216`} strokeWidth="1.5" />
          {pilings.map((x) => (
            <path key={x} d={`M${x} 214 L${x} 296`} strokeWidth={pilingStrokeWidth} />
          ))}
          <g transform={`translate(${pavilionShift} 0)`}>
            <path d={`M${pavilionLeftPostLocal} 226 L${pavilionLeftPostLocal} 200 M510 226 L510 200`} strokeWidth={pilingStrokeWidth} />
            <path d={`M${pavilionLeftPostLocal - 12} 201 L${pavilionPeak} 182 L522 201 Z`} />
          </g>
        </g>

        {/* Pier lights and their reflections */}
        {pierLamps.map((x) => (
          <g key={x}>
            <path d={`M${x} 226 L${x} 194`} strokeWidth="2" className="stroke-zinc-950" />
            <circle cx={x} cy="193" r="24" fill="url(#beach-lamplight)" />
            <circle cx={x} cy="193" r="3" className="fill-amber-200" />
          </g>
        ))}

        {/* Surf and sand */}
        <path d={wetSand} className="fill-slate-300" opacity="0.35" transform="translate(0 -5)" />
        <path d={wetSand} fill="#2a2e38" />
        <path d={drySand} fill="url(#beach-sand)" />

        {/* Dune with sea oats */}
        <path d={dune} fill="url(#beach-dune)" />
        {seaOats.map((stalk, i) => (
          <g key={stalk.x} transform={`translate(${stalk.x} ${stalk.y})`} fill="none" strokeLinecap="round" className="stroke-zinc-950">
            <g
              className="motion-safe:animate-sea-oat-sway"
              style={{ transformBox: "fill-box", transformOrigin: "center bottom", animationDelay: `${i * 0.35}s` }}
            >
              {/* Grass at the base */}
              <path d="M0 6 C-4 -10 -10 -20 -20 -26 M0 6 C2 -12 8 -24 18 -32 M0 6 C-1 -14 -4 -26 -8 -36" strokeWidth="1.8" />
              {/* Stalk and drooping seed head */}
              <path d={`M0 6 C0 ${-stalk.height * 0.5} ${stalk.lean * 0.2} ${-stalk.height * 0.85} ${stalk.lean * 0.5} ${-stalk.height}`} strokeWidth="1.8" />
              <path d={`M${stalk.lean * 0.5} ${-stalk.height} q ${stalk.lean * 0.3} -10 ${stalk.lean * 0.7} 6`} strokeWidth="6" strokeDasharray="1 5" />
              <path d={`M${stalk.lean * 0.5} ${-stalk.height} q ${stalk.lean * 0.3} -10 ${stalk.lean * 0.7} 6`} strokeWidth="2" />
            </g>
          </g>
        ))}
      </svg>

      <div className="absolute inset-x-0 top-0 p-6 sm:p-8">
        <p className="text-2xl font-bold text-zinc-100">No active alerts</p>
        <p className="mt-2 text-zinc-300">The National Weather Service has nothing in effect for Alabama right now.</p>
      </div>
    </div>
  );
}