import { useWeatherAlerts } from "../hooks/useWeatherAlerts";
import type { WeatherAlert } from "../api/weatherAlerts";
import NoAlerts from "./NoAlerts";
import Radar from "./Radar";

const timeFormat = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });

const severityStyles: Record<string, string> = {
  Extreme: "border-red-500",
  Severe: "border-orange-400",
  Moderate: "border-amber-300",
  Minor: "border-sky-400"
};

// expires is when the message goes out of date, not when the hazard ends
function timingText(alert: WeatherAlert) {
  return alert.ends ? `Until ${timeFormat.format(new Date(alert.ends))}` : `Message expires ${timeFormat.format(new Date(alert.expires))}`;
}

// NWS text breaks lines mid-sentence. Join those, but keep blank lines and list items.
function joinWrappedLines(text: string) {
  return text.replace(/(?<!\n)\n(?!\n|[-*] )/g, " ");
}

export default function WeatherAlerts() {
  const { alerts, lastChecked, failed } = useWeatherAlerts();

  return (
    <section>
      {failed && (
        <p className="mt-6 rounded-xl border border-amber-300 p-4 text-amber-300">
          {alerts ? "Couldn't refresh the alerts, so this list may be out of date." : "Couldn't load the alerts."} Check <a href="https://www.weather.gov" className="underline">weather.gov</a> for current information.
        </p>
      )}

      {!alerts && !failed && <p className="mt-6 text-zinc-400">Checking for alerts...</p>}
      
      {lastChecked && <p className="mt-4 text-sm text-zinc-500">Last checked {timeFormat.format(lastChecked)}</p>}

      {alerts?.length === 0 && !failed && (
        <div className="mt-6">
          <NoAlerts />
        </div>
      )}

      {alerts && alerts.length > 0 && (
        <>
          <ul className="mt-6 grid gap-4">
            {alerts.map((alert) => (
              <li key={alert.id}>
                <details className={`group rounded-xl border-l-4 bg-zinc-950 ${severityStyles[alert.severity] ?? "border-zinc-600"}`}>
                  <summary className="flex cursor-pointer items-start justify-between gap-4 p-5 [&::-webkit-details-marker]:hidden">
                    <span>
                      <span className="block font-semibold text-zinc-100">{alert.event}</span>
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
            ))}
          </ul>
          
          <Radar />
        </>
      )}
    </section>
  );
}