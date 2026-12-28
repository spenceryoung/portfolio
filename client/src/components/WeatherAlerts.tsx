import { useWeatherAlerts } from "../hooks/useWeatherAlerts";
import type { WeatherAlert } from "../types/weatherAlert";
import { getDamageThreat } from "../api/weatherAlerts";
import NoAlerts from "./NoAlerts";
import Radar from "./Radar";

const timeFormat = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

const severityStyles: Record<string, string> = {
  Extreme: "border-red-500",
  Severe: "border-orange-400",
  Moderate: "border-amber-300",
  Minor: "border-sky-400"
};

const damageThreats: Record<string, { label: string; style: string }> = {
  CATASTROPHIC: { label: "Catastrophic damage threat", style: "border-red-500 bg-red-500/20 text-red-200" },
  DESTRUCTIVE: { label: "Destructive damage threat", style: "border-red-400/40 text-red-300" },
  CONSIDERABLE: { label: "Considerable damage threat", style: "border-orange-400/40 text-orange-300" }
};

const hazards = [
  { field: "tornadoDetection", name: "Tornado" },
  { field: "flashFloodDetection", name: "Flash flooding" },
  { field: "waterspoutDetection", name: "Waterspout" },
  { field: "snowSquallDetection", name: "Snow squall" }
];

const detectionLabels: Record<string, string> = {
  "OBSERVED": "observed",
  "RADAR INDICATED": "indicated by radar",
  "RADAR AND GAUGE INDICATED": "indicated by radar and rain gauges",
  "POSSIBLE": "possible"
};

export default function WeatherAlerts() {
  const { alerts, lastChecked, loading, failed } = useWeatherAlerts();

  return (
    <section>
      {failed && (
        <p className="mt-6 rounded-xl border border-amber-300 p-4 text-amber-300">
          {alerts ? "Couldn't refresh the alerts, so this list may be out of date." : "Couldn't load the alerts."} Check <a href="https://www.weather.gov" className="underline">weather.gov</a> for current information.
        </p>
      )}

      {loading && (
        <div role="status">
          <span className="sr-only">Checking for alerts...</span>
          <div className="mt-4 h-5 w-64 rounded bg-zinc-800 motion-safe:animate-pulse" aria-hidden="true" />

          <div className="mt-6 grid gap-4">
            {[1, 2, 3].map((n) => (
              <AlertSkeleton key={n} />
            ))}
          </div>
        </div>
      )}

      {!alerts && !failed && <p className="mt-6 text-zinc-400">Checking for alerts...</p>}

      {lastChecked && <p className="mt-4 text-sm text-zinc-500">*Last checked {timeFormat.format(lastChecked)}</p>}

      {alerts?.length === 0 && !failed && (
        <div className="mt-6">
          <NoAlerts />
        </div>
      )}

      {alerts && alerts.length > 0 && (
        <>
          <ul className="mt-6 grid gap-4">
            {alerts.map((alert) => {
              const detection = detectionText(alert);
              const damageThreat = damageThreats[getDamageThreat(alert)];

              return (
                <li key={alert.id}>
                  <details className={`group rounded-xl border-l-4 bg-zinc-950 ${severityStyles[alert.severity] ?? "border-zinc-600"}`}>
                    <summary className="flex cursor-pointer items-start justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="font-semibold text-zinc-100">{alert.event}</span>
                          {damageThreat && <span className={`rounded-md border px-2 py-0.5 text-xs font-medium ${damageThreat.style}`}>{damageThreat.label}</span>}
                        </span>
                        {detection && <span className="mt-1 block font-semibold text-red-400">{detection}</span>}
                        <span className="mt-1 block text-sm text-zinc-400">{alert.severity} · {timingText(alert)}</span>
                        <span className="mt-2 block text-zinc-400">{alert.areaDesc}</span>
                      </span>
                      <svg viewBox="0 0 20 20" className="mt-1 size-5 shrink-0 fill-none stroke-zinc-400 transition-transform group-open:rotate-180" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 8 L10 13 L15 8" />
                      </svg>
                    </summary>

                    <div className="border-t border-zinc-800 p-5 text-zinc-400">
                      <p className="whitespace-pre-line">{joinWrappedLines(alert.description)}</p>

                      {alert.instruction && (
                        <>
                          <h3 className="mt-6 font-semibold text-zinc-100">What to do</h3>
                          <p className="mt-2 whitespace-pre-line">{joinWrappedLines(alert.instruction)}</p>
                        </>
                      )}

                      <p className="mt-6 text-sm text-zinc-500">Issued by {alert.senderName}</p>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>

          <Radar />
        </>
      )}
    </section>
  );
}

// For example: "Tornado indicated by radar". Empty when the alert has no detection info.
function detectionText(alert: WeatherAlert) {
  return hazards.flatMap(({ field, name }) => {
    const label = detectionLabels[alert.parameters[field]?.[0] ?? ""];
    return label ? [`${name} ${label}`] : [];
  }).join(" · ");
}

// expires is when the message goes out of date, not when the hazard ends
function timingText(alert: WeatherAlert) {
  return alert.ends ? `Until ${timeFormat.format(new Date(alert.ends))}` : `Message expires ${timeFormat.format(new Date(alert.expires))}`;
}

// NWS text breaks lines mid-sentence. Join those, but keep blank lines and list items.
function joinWrappedLines(text: string) {
  return text.replace(/(?<!\n)\n(?!\n|[-*] )/g, " ");
}

function AlertSkeleton() {
  return (
    <div className="rounded-xl border-l-4 border-zinc-800 bg-zinc-950 p-5 motion-safe:animate-pulse" aria-hidden="true">
      <div className="h-5 w-48 rounded bg-zinc-800" />
      <div className="mt-3 h-4 w-64 max-w-full rounded bg-zinc-800" />
      <div className="mt-4 h-4 w-40 rounded bg-zinc-800" />
    </div>
  );
}
