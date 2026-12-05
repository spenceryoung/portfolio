import { Link, useLocation } from "react-router";

const stars = Array.from({ length: 50 }, (_, i) => ({
	id: i,
	top: Math.random() * 70,
	left: Math.random() * 100,
	size: Math.random() * 2 + 1,
}));

export default function FourOhFour() {
    const location = useLocation();
  
    return (
      <div className="text-center">
        <div className="relative h-[300px] overflow-hidden rounded-2xl bg-gradient-to-b from-zinc-950 to-zinc-900 sm:h-[420px]">
          {/* Stars */}
          {stars.map((star) => (
            <span
              key={star.id}
              className="absolute rounded-full bg-zinc-300"
              style={{ top: `${star.top}%`, left: `${star.left}%`, width: star.size, height: star.size }}
            />
          ))}
  
          {/* Giant 404 */}
          <div className="absolute inset-0 flex items-center justify-center pb-10 sm:pb-0">
            <span className="select-none text-[7rem] font-black leading-none text-zinc-800 sm:text-[11rem]">404</span>
          </div>
  
          {/* Back mountains */}
          <svg className="absolute bottom-0 h-24 w-full sm:h-40" viewBox="0 0 1000 200" preserveAspectRatio="none">
            <path d="M0 200 L0 120 L120 60 L240 130 L380 40 L520 120 L650 70 L800 140 L900 90 L1000 130 L1000 200 Z" className="fill-zinc-800" />
          </svg>
  
          {/* Front mountains */}
          <svg className="absolute bottom-0 h-16 w-full sm:h-28" viewBox="0 0 1000 200" preserveAspectRatio="none">
            <path d="M0 200 L0 150 L150 90 L300 160 L450 100 L600 170 L780 80 L1000 160 L1000 200 Z" className="fill-zinc-950" />
          </svg>
        </div>
  
        <h1 className="mt-10 text-2xl font-bold sm:text-3xl">You've wandered off the map.</h1>
        <p className="mt-3 text-zinc-400">
          There's nothing at <code className="rounded bg-zinc-800 px-2 py-0.5 text-sky-400">{location.pathname}</code>
        </p>
        <Link
          to="/"
          className="mt-8 inline-block rounded-lg bg-sky-400 px-5 py-2 font-semibold text-zinc-900 transition-colors hover:bg-sky-300"
        >
          Take me home
        </Link>
      </div>
    );
}