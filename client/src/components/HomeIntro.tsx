import Moon from "./Moon";

// Static scene data: created once, outside the component.
const stars = Array.from({ length: 70 }, (_, i) => ({
  id: i,
  x: Math.random() * 1000,
  y: 40 + Math.random() * 500,
  r: Math.random() * 1 + 0.6,
  opacity: 0.4 + Math.random() * 0.6,
}));

// Horizontal streaks under the moon: its reflection on the water
const moonGlints = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  x: 820 + (i % 2 === 0 ? -1 : 1) * i * 1.5,
  y: 642 + i * 12,
  width: 30 + i * 7,
  opacity: 0.7 - i * 0.05,
}));

// Gaps between the dock's boards. They get closer together toward the far end, which gives it depth.
const dockGaps = Array.from({ length: 11 }, (_, i) => {
  const t = 1 - (1 - (i + 1) / 12) ** 1.7;
  return { id: i, x1: 60 + 150 * t, x2: 200 + 68 * t, y: 800 - 104 * t };
});

const backMountains = "M0 630 L0 530 L120 500 L240 530 L360 480 L470 520 L580 450 L700 500 L800 400 L900 460 L1000 430 L1000 630 Z";
const frontMountains = "M0 630 L0 570 L110 530 L230 580 L340 520 L450 570 L560 550 L600 552 L690 552 L740 540 L850 590 L1000 550 L1000 630 Z";

export default function HomeIntro() {
  return (
    <section className="relative h-150 overflow-hidden rounded-2xl bg-zinc-950 sm:h-160 lg:h-170">
      {/* The landscape */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1000 800"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <defs>
          <filter id="home-blur" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id="home-soft">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <linearGradient id="home-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#09090b" />
            <stop offset="55%" stopColor="#111216" />
            <stop offset="100%" stopColor="#25272e" />
          </linearGradient>
          <radialGradient id="home-moonlight">
            <stop offset="0%" stopColor="#f4f4f5" stopOpacity="0.32" />
            <stop offset="35%" stopColor="#a1a1aa" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#a1a1aa" stopOpacity="0" />
          </radialGradient>
          {/* Mountains are brightest near the moon at 820, 330 */}
          <radialGradient id="home-back-mountains" gradientUnits="userSpaceOnUse" cx="820" cy="330" r="650">
            <stop offset="0%" stopColor="#43464f" />
            <stop offset="50%" stopColor="#27292f" />
            <stop offset="100%" stopColor="#18191d" />
          </radialGradient>
          <radialGradient id="home-front-mountains" gradientUnits="userSpaceOnUse" cx="820" cy="330" r="650">
            <stop offset="0%" stopColor="#17181c" />
            <stop offset="50%" stopColor="#0f1013" />
            <stop offset="100%" stopColor="#09090b" />
          </radialGradient>
          <linearGradient id="home-dock" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#52525b" />
            <stop offset="100%" stopColor="#27272a" />
          </linearGradient>
          <radialGradient id="home-lantern">
            <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#fcd34d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="home-lake" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c1e23" />
            <stop offset="100%" stopColor="#0b0b0d" />
          </linearGradient>
        </defs>

        {/* Sky */}
        <rect width="1000" height="640" fill="url(#home-sky)" />

        {/* Stars */}
        {stars.map((star) => (
          <circle key={star.id} cx={star.x} cy={star.y} r={star.r} className="fill-zinc-200" opacity={star.opacity} />
        ))}

        {/* Moon and its glow */}
        <circle cx="820" cy="330" r="180" fill="url(#home-moonlight)" />
        <Moon x={820} y={330} />

        {/* Mountains */}
        <path d={backMountains} fill="url(#home-back-mountains)" />
        <path d={frontMountains} fill="url(#home-front-mountains)" />

        {/* Cabin */}
        <rect x="655" y="498" width="7" height="14" className="fill-zinc-950" />
        <rect x="620" y="525" width="50" height="27" className="fill-zinc-900" />
        <polygon points="612,527 645,502 678,527" className="fill-zinc-950" />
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
        <g transform="translate(0 1260) scale(1 -1)" opacity="0.4">
          <path d={backMountains} fill="url(#home-back-mountains)" />
          <path d={frontMountains} fill="url(#home-front-mountains)" />
        </g>

        {/* Cabin window reflection */}
        <rect x="628" y="717" width="13" height="10" className="fill-amber-300" opacity="0.3" filter="url(#home-blur)" />

        {/* Moon reflection */}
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

        {/* Canoe, with ripples beneath it */}
        <g fill="none" strokeWidth="1.5" strokeLinecap="round" className="stroke-zinc-500" opacity="0.5">
          <path d="M318 737 h112 M342 744 h76 M360 751 h34" />
        </g>
        <path d="M300 709 C322 721 420 721 442 709 C438 727 424 735 404 736 L338 736 C318 735 304 727 300 709 Z" className="fill-zinc-950" />
        <path d="M300 709 C322 721 420 721 442 709" fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-zinc-500" />

        {/* Dock */}
        <g strokeWidth="6" strokeLinecap="round" className="stroke-zinc-950">
          <path d="M212 690 L212 722 M160 730 L160 768 M240 738 L240 776" />
        </g>
        <path d="M60 800 L210 696 L268 696 L200 800 Z" fill="url(#home-dock)" />
        {dockGaps.map((gap) => (
          <line key={gap.id} x1={gap.x1} x2={gap.x2} y1={gap.y} y2={gap.y} strokeWidth="1.5" className="stroke-zinc-900" />
        ))}
        <path d="M268 696 L200 800 L208 800 L272 700 Z" className="fill-zinc-950" />

        {/* Lantern on the corner post, and its reflection */}
        <circle cx="266" cy="664" r="42" fill="url(#home-lantern)" />
        <path d="M266 674 L266 722" strokeWidth="5" strokeLinecap="round" className="stroke-zinc-950" />
        <rect x="261" y="658" width="10" height="13" rx="2" className="fill-amber-300" />
        <path d="M260 657 h12 M260 672 h12 M262 656 C262 648 270 648 270 656" fill="none" strokeWidth="2" strokeLinecap="round" className="stroke-zinc-950" />
      </svg>

      {/* Shooting star */}
      <div className="absolute left-[15%] top-[12%] rotate-25" aria-hidden="true">
        <div className="h-px w-24 bg-linear-to-r from-transparent to-zinc-100 opacity-0 motion-safe:animate-shooting-star" />
      </div>

      {/* Intro text */}
      <div className="absolute inset-x-0 top-0 max-w-xl p-6 sm:p-12">
        <p className="font-mono text-base text-sky-400">Hi, I'm</p>
        <h1 className="mt-2 text-4xl font-bold sm:text-6xl">Spencer Young</h1>
        <p className="mt-4 text-lg text-zinc-400">
          Full stack software engineer with 10+ years experience building reliable .NET back ends and clean, fast front ends.
        </p>
      </div>
    </section>
  );
}