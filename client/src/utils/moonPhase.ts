const SYNODIC_MONTH = 29.530588853; // days from one new moon to the next
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14); // a recorded new moon: Jan 6, 2000, 18:14 UTC

const PHASE_NAMES = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];

export type MoonPhase = {
  phase: number; // 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter
  illumination: number; // 0 to 1: how much of the disc is lit
  name: string;
};

export function getMoonPhase(date: Date): MoonPhase {
  const daysSince = (date.getTime() - KNOWN_NEW_MOON) / 86_400_000;
  const age = ((daysSince % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const phase = age / SYNODIC_MONTH;

  return {
    phase,
    illumination: (1 - Math.cos(2 * Math.PI * phase)) / 2,
    name: PHASE_NAMES[Math.round(phase * 8) % 8],
  };
}

// SVG path for the lit part of the moon (as seen from the Northern Hemisphere)
export function getMoonLitPath(cx: number, cy: number, r: number, phase: number): string {
  const waxing = phase < 0.5;
  const k = Math.cos(2 * Math.PI * phase);
  const rx = Math.abs(k) * r;

  const outerSweep = waxing ? 1 : 0;
  const terminatorSweep = (k > 0) === waxing ? 0 : 1;

  return `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${terminatorSweep} ${cx} ${cy - r} Z`;
}