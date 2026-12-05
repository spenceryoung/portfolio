// Static scene data: created once, outside the component.
const stars = Array.from({ length: 70 }, (_, i) => ({
	id: i,
	x: Math.random() * 1000,
	y: 40 + Math.random() * 500,
	r: Math.random() * 1 + 0.6,
}));

// Horizontal streaks under the moon: its reflection on the water
const moonGlints = Array.from({ length: 12 }, (_, i) => ({
	id: i,
	y: 642 + i * 12,
	width: 46 - i * 3,
	opacity: 0.5 - i * 0.035,
}));

const backMountains =
	"M0 630 L0 530 L120 500 L240 530 L360 480 L470 520 L580 450 L700 500 L800 400 L900 460 L1000 430 L1000 630 Z";
const frontMountains =
	"M0 630 L0 570 L110 530 L230 580 L340 520 L450 570 L560 550 L600 552 L690 552 L740 540 L850 590 L1000 550 L1000 630 Z";


export default function HomeIntro() {
  return (
    <section className="relative h-[600px] overflow-hidden rounded-2xl bg-gradient-to-b from-zinc-950 to-zinc-900 sm:h-[640px] lg:h-[680px]">
      {/* The landscape */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1000 800"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <filter id="home-blur">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="home-soft">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <linearGradient id="home-lake" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#18181b" />
            <stop offset="100%" stopColor="#09090b" />
          </linearGradient>
        </defs>

        {/* Stars */}
        {stars.map((star) => (
          <circle key={star.id} cx={star.x} cy={star.y} r={star.r} className="fill-zinc-300" />
        ))}

        {/* Moon */}
        <circle cx="820" cy="330" r="50" className="fill-zinc-200" opacity="0.15" filter="url(#home-blur)" />
        <circle cx="820" cy="330" r="30" className="fill-zinc-200" />

        {/* Mountains */}
        <path d={backMountains} className="fill-zinc-800" />
        <path d={frontMountains} className="fill-zinc-950" />

        {/* Cabin */}
        <rect x="655" y="498" width="7" height="14" className="fill-zinc-700" />
        <rect x="620" y="525" width="50" height="27" className="fill-zinc-800" />
        <polygon points="612,527 645,502 678,527" className="fill-zinc-700" />
        <rect x="650" y="535" width="11" height="17" className="fill-zinc-950" />
        <circle cx="634.5" cy="538" r="16" className="fill-amber-300" opacity="0.35" filter="url(#home-blur)" />
        <rect x="628" y="533" width="13" height="10" className="fill-amber-300" />

        {/* Chimney smoke */}
        {[0, 2, 4].map((delay) => (
          <circle
            key={delay}
            cx="658"
            cy="494"
            r="5"
            className="fill-zinc-500 opacity-0 motion-safe:animate-smoke"
            filter="url(#home-soft)"
            style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${delay}s` }}
          />
        ))}

        {/* Lake */}
        <rect x="0" y="630" width="1000" height="170" fill="url(#home-lake)" />

        {/* Mountain reflections */}
        <g transform="translate(0 1260) scale(1 -1)" opacity="0.35">
          <path d={backMountains} className="fill-zinc-800" />
          <path d={frontMountains} className="fill-zinc-950" />
        </g>

        {/* Cabin window reflection */}
        <rect x="628" y="717" width="13" height="10" className="fill-amber-300" opacity="0.3" filter="url(#home-blur)" />

        {/* Moon reflection */}
        {moonGlints.map((glint) => (
          <line
            key={glint.id}
            x1={820 - glint.width / 2}
            x2={820 + glint.width / 2}
            y1={glint.y}
            y2={glint.y}
            strokeWidth="2"
            strokeLinecap="round"
            className="stroke-zinc-200"
            opacity={glint.opacity}
          />
        ))}
      </svg>

      {/* Shooting star */}
      <div className="absolute left-[15%] top-[12%] rotate-[25deg]" aria-hidden="true">
        <div className="h-px w-24 bg-gradient-to-r from-transparent to-zinc-100 opacity-0 motion-safe:animate-shooting-star" />
      </div>

      {/* Intro text */}
      <div className="absolute inset-x-0 top-0 max-w-xl p-6 sm:p-12">
        <p className="font-mono text-md text-sky-400">Hi, I'm</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-6xl">Spencer Young</h1>
        <p className="mt-4 text-lg text-zinc-400">
          Full stack software engineer with 10+ years experience building reliable .NET back ends and clean, fast front ends.
        </p>
      </div>
    </section>
  );
}