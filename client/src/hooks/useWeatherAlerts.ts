import { useEffect, useState } from "react";
import type { WeatherAlert } from "../types/weatherAlert";
import { getWeatherAlerts } from "../api/weatherAlerts";

const refreshInterval = 2 * 60 * 1000;
const requestTimeout = 15 * 1000;

export function useWeatherAlerts() {
  // null means no request has succeeded yet, which is different from an empty list
  const [alerts, setAlerts] = useState<WeatherAlert[] | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [failed, setFailed] = useState(false);

  // Only true before the first request finishes. Refreshes keep showing the current alerts.
  const loading = alerts === null && !failed;

  useEffect(() => {
    const controller = new AbortController();
    let requestInProgress = false;

    async function load() {
      // Only one request at a time, so an older response can't replace a newer one
      if (requestInProgress) return;
      requestInProgress = true;

      try {
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(requestTimeout)]);
        const latest = await getWeatherAlerts(signal);
        setAlerts(latest);
        setLastChecked(new Date());
        setFailed(false);
      } catch {
        // Leaving the page cancels the request, which isn't a real failure
        if (!controller.signal.aborted) {
          setFailed(true);
        }
      } finally {
        requestInProgress = false;
      }
    }

    // Skip refreshes while the tab is hidden, then catch up as soon as it's visible again
    function loadIfVisible() {
      if (document.visibilityState === "visible") load();
    }

    load();
    const timer = setInterval(loadIfVisible, refreshInterval);
    document.addEventListener("visibilitychange", loadIfVisible);

    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", loadIfVisible);
      controller.abort();
    };
  }, []);

  return { alerts, lastChecked, failed, loading };
}