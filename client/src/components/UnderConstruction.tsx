import { Link } from "react-router";

type UnderConstructionProps = {
	page: string;
	message?: string;
};

const stars = Array.from({ length: 50 }, (_, i) => ({
	id: i,
	x: Math.random() * 1000,
	y: 20 + Math.random() * 240,
	r: Math.random() * 1 + 0.6,
}));

export default function UnderConstruction({
	page,
	message = "I'm still clearing this trail. Check back soon.",
}: UnderConstructionProps) {
	return (
		<div className="text-center">
			<div className="relative h-[360px] overflow-hidden rounded-2xl bg-gradient-to-b from-zinc-950 to-zinc-900 sm:h-[420px] lg:h-[460px]">
				<svg
					className="absolute inset-0 h-full w-full"
					viewBox="0 0 1000 500"
					preserveAspectRatio="xMidYMax slice"
					aria-hidden="true"
				>
					<defs>
						<filter id="uc-blur">
							<feGaussianBlur stdDeviation="6" />
						</filter>
						<pattern id="uc-stripes" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
							<rect width="16" height="16" className="fill-zinc-900" />
							<rect width="8" height="16" className="fill-amber-400" />
						</pattern>
					</defs>

					{/* Stars */}
					{stars.map((star) => (
						<circle key={star.id} cx={star.x} cy={star.y} r={star.r} className="fill-zinc-300" />
					))}

					{/* Moon */}
					<circle cx="250" cy="190" r="44" className="fill-zinc-200" opacity="0.15" filter="url(#uc-blur)" />
					<circle cx="250" cy="190" r="26" className="fill-zinc-200" />

					{/* Mountains and ground */}
					<path
						d="M0 360 L0 280 L110 230 L230 290 L350 200 L470 270 L590 210 L700 280 L820 190 L920 260 L1000 230 L1000 360 Z"
						className="fill-zinc-800"
					/>
					<path
						d="M0 500 L0 340 L150 310 L300 350 L450 320 L600 345 L750 315 L900 350 L1000 330 L1000 500 Z"
						className="fill-zinc-950"
					/>

					{/* Dirt trail winding into the hills */}
					<path
						d="M440 500 C 470 450, 560 440, 540 400 C 525 370, 580 355, 600 345 L 612 346 C 600 360, 560 375, 575 400 C 595 445, 520 460, 560 500 Z"
						className="fill-zinc-800"
						opacity="0.6"
					/>

					{/* Sign posts */}
					<rect x="455" y="330" width="8" height="105" className="fill-amber-950" />
					<rect x="537" y="330" width="8" height="105" className="fill-amber-950" />

					{/* Sign board */}
					<rect x="435" y="335" width="130" height="56" rx="4" className="fill-amber-900 stroke-amber-950" strokeWidth="2" />
					<text x="500" y="360" textAnchor="middle" fontSize="15" fontWeight="700" className="fill-amber-100 font-mono">
						TRAIL CLOSED
					</text>
					<text x="500" y="379" textAnchor="middle" fontSize="10" className="fill-amber-200 font-mono" opacity="0.7">
						under construction
					</text>

					{/* Barricade */}
					<rect x="595" y="416" width="6" height="26" className="fill-zinc-600" />
					<rect x="689" y="416" width="6" height="26" className="fill-zinc-600" />
					<rect x="585" y="400" width="120" height="16" rx="2" fill="url(#uc-stripes)" />

					{/* Lantern on the barricade */}
					<circle cx="692" cy="388" r="18" className="fill-amber-300 motion-safe:animate-pulse" opacity="0.35" filter="url(#uc-blur)" />
					<path d="M686 377 Q692 368 698 377" fill="none" strokeWidth="1.5" className="stroke-zinc-500" />
					<rect x="684" y="377" width="16" height="4" rx="1" className="fill-zinc-600" />
					<rect x="686" y="381" width="12" height="15" rx="2" className="fill-amber-300" />
					<rect x="684" y="396" width="16" height="4" rx="1" className="fill-zinc-600" />
				</svg>
			</div>

			<h1 className="mt-10 text-2xl font-bold sm:text-3xl">{page} is under construction.</h1>
			<p className="mt-3 text-zinc-400">{message}</p>
			<Link
				to="/"
				className="mt-8 inline-block rounded-lg bg-sky-400 px-5 py-2 font-semibold text-zinc-900 transition-colors hover:bg-sky-300"
			>
				Back to camp
			</Link>
		</div>
	);
}