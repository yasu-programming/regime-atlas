"use client";

import { useCallback, useEffect, useState } from "react";
import type { SnapshotYear } from "./types";

const snapshotCache = new Map<number, object>();

interface SnapshotResult {
  data: object | null;
  error: string | null;
  retry: () => void;
}

interface SnapshotState {
  snapshotYear: SnapshotYear;
  data: object | null;
  error: string | null;
}

export function useSnapshot(snapshotYear: SnapshotYear): SnapshotResult {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<SnapshotState>(() => ({
    snapshotYear,
    data: snapshotCache.get(snapshotYear) ?? null,
    error: null,
  }));

  useEffect(() => {
    let cancelled = false;
    const cached = snapshotCache.get(snapshotYear);
    if (cached) {
      setState({ snapshotYear, data: cached, error: null });
      return () => {
        cancelled = true;
      };
    }

    setState({ snapshotYear, data: null, error: null });
    fetch(`/maps/world_${snapshotYear}.topo.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<object>;
      })
      .then((topology) => {
        snapshotCache.set(snapshotYear, topology);
        if (!cancelled) setState({ snapshotYear, data: topology, error: null });
      })
      .catch(() => {
        if (!cancelled) {
          setState({
            snapshotYear,
            data: null,
            error: "地図データの読み込みに失敗しました。",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, snapshotYear]);

  const retry = useCallback(() => {
    snapshotCache.delete(snapshotYear);
    setState({ snapshotYear, data: null, error: null });
    setAttempt((current) => current + 1);
  }, [snapshotYear]);

  if (state.snapshotYear !== snapshotYear) {
    return {
      data: snapshotCache.get(snapshotYear) ?? null,
      error: null,
      retry,
    };
  }

  return { data: state.data, error: state.error, retry };
}
