import { useEffect, useState } from "react";

export type ApiStatus = "checking" | "online" | "offline";

const API_URL = import.meta.env.VITE_API_URL;
const ATTEMPTS = 3;
const ATTEMPT_TIMEOUT_MS = 15000;
const RETRY_DELAY_MS = 3000;
const CHECK_INTERVAL_MS = 60000;

// Waits for the given time, but finishes early if the signal is aborted
function delay(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });
}

export function useApiStatus() {
  const [status, setStatus] = useState<ApiStatus>("checking");

  useEffect(() => {
    const controller = new AbortController();

    // One check, with retries. Returns true if the API answered healthy.
    async function checkOnce() {
      for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
        try {
          const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(ATTEMPT_TIMEOUT_MS)]);
          const response = await fetch(`${API_URL}/health`, { signal });

          if (response.ok) {
            return true;
          }
        } catch {
          if (controller.signal.aborted) return false;
        }

        if (attempt < ATTEMPTS) {
          await delay(RETRY_DELAY_MS, controller.signal);
        }
      }

      return false;
    }

    async function run() {
      while (!controller.signal.aborted) {
        if (document.visibilityState === "visible") {
          const online = await checkOnce();

          if (controller.signal.aborted) return;
          setStatus(online ? "online" : "offline");
        }

        await delay(CHECK_INTERVAL_MS, controller.signal);
      }
    }

    run();

    return () => controller.abort();
  }, []);

  return status;
}