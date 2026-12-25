"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const POLL_MS = 2000;

type State = { rev: number; called_numbers: number[] };

/** Live called numbers, polled from /api/state while `enabled`. */
export function useGameState(enabled = true) {
  const [called, setCalled] = useState<number[]>([]);
  const [connected, setConnected] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const revRef = useRef(-1);
  const pendingRef = useRef(0);

  // Ignore anything older than what is shown, and polls that land mid-save.
  const apply = useCallback((s: State) => {
    if (s.rev < revRef.current) return;
    const changed = s.rev !== revRef.current;
    revRef.current = s.rev;
    if (pendingRef.current > 0) return;
    setCalled((prev) =>
      !changed && prev.join() === s.called_numbers.join() ? prev : s.called_numbers,
    );
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let timer: number | undefined;
    const poll = async () => {
      window.clearTimeout(timer);
      try {
        const res = await fetch("/api/state", {
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) throw new Error(String(res.status));
        const s = (await res.json()) as State;
        if (!active) return;
        apply(s);
        setLoaded(true);
        setConnected(true);
      } catch {
        if (active) setConnected(false);
      }
      if (active) {
        window.clearTimeout(timer);
        timer = window.setTimeout(poll, POLL_MS);
      }
    };
    poll();
    const onVisible = () => {
      if (document.visibilityState === "visible") poll();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      active = false;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled, apply]);

  /** Shows `optimistic` right away, saves, then settles on the server's answer. */
  const mutate = useCallback(
    async (optimistic: (prev: number[]) => number[], path: string, body?: unknown) => {
      pendingRef.current++;
      setCalled(optimistic);
      let saved: State | null = null;
      try {
        const res = await fetch(path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: body ? JSON.stringify(body) : undefined,
        });
        if (res.ok) saved = (await res.json()) as State;
        else console.error("API error", path, res.status);
      } catch (e) {
        console.error("Network error", path, e);
      }
      pendingRef.current--;
      if (saved) apply(saved);
      return saved !== null;
    },
    [apply],
  );

  return { called, connected, loaded, mutate };
}
