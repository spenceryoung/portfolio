import { useEffect, useState } from "react";

export type ApiStatus = "checking" | "online" | "offline";

const API_URL = import.meta.env.VITE_API_URL;
const ATTEMPTS = 3;
const ATTEMPT_TIMEOUT_MS = 15000;
const RETRY_DELAY_MS = 3000;
const CHECK_INTERVAL_MS = 60000;

// Waits for the given time. Finishes early if the signal is aborted,
// or (when wakeOnVisible is true) as soon as the tab becomes visible.
function wait(ms: number, signal: AbortSignal, wakeOnVisible = false) {
  return new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resolve();
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") finish();
    };

    const timer = setTimeout(finish, ms);
    signal.addEventListener("abort", finish);

    if (wakeOnVisible) {
      document.addEventListener("visibilitychange", onVisibilityChange);
    }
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
          await wait(RETRY_DELAY_MS, controller.signal);
        }
      }

      return false;
    }

    async function run() {
      let firstCheck = true;

      while (!controller.signal.aborted) {
        if (firstCheck || document.visibilityState === "visible") {
          firstCheck = false;
          const online = await checkOnce();

          if (controller.signal.aborted) return;
          setStatus(online ? "online" : "offline");
        }

        await wait(CHECK_INTERVAL_MS, controller.signal, true);
      }
    }

    run();

    return () => controller.abort();
  }, []);

  return status;
}