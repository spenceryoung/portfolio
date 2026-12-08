import { useEffect, useState } from "react";
import { apiGet } from "../api/client";

type Result<T> = {
  path: string;
  data: T | null;
  error: Error | null;
};

const SLOW_AFTER_MS = 3000;

export function useApi<T>(path: string) {
  const [result, setResult] = useState<Result<T> | null>(null);
  const [slowPath, setSlowPath] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => setSlowPath(path), SLOW_AFTER_MS);

    apiGet<T>(path, controller.signal)
      .then((data) => setResult({ path, data, error: null }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({ path, data: null, error: error instanceof Error ? error : new Error("Request failed") });
      })
      .finally(() => clearTimeout(timer));

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [path]);

  const current = result?.path === path ? result : null;
  const loading = current === null;

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading,
    slow: loading && slowPath === path,
  };
}