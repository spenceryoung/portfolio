import { useEffect, useState } from "react";
import { apiGet } from "../api/client";

type Result<T> = {
  path: string;
  data: T | null;
  error: Error | null;
};

export function useApi<T>(path: string) {
  const [result, setResult] = useState<Result<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    apiGet<T>(path, controller.signal)
      .then((data) => setResult({ path, data, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) { return };
        setResult({ path, data: null, error: error instanceof Error ? error : new Error("Request failed") });
      });

    return () => controller.abort();
  }, [path]);

  const current = result?.path === path ? result : null;

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: current === null,
  };
}