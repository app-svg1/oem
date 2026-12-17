"use client";

import { useEffect, useState } from "react";

/**
 * Types example questions out one letter at a time, holds each, erases it and moves to the next,
 * for a search bar's placeholder (owner's call 2026-12-17). Stops while `paused` (the visitor is
 * typing or the field has focus) and shows the first example still when the visitor prefers
 * reduced motion. Returns the text to show and whether the caret should show.
 */
export function useTypedExamples(examples: string[], paused: boolean): { text: string; typing: boolean } {
  // Starts on the first example in full (also what shows before the page's script runs), then erases it.
  const [state, setState] = useState({ i: 0, n: examples[0]?.length ?? 0, phase: "hold" as "type" | "hold" | "erase" });
  const [still, setStill] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const current = examples[state.i % Math.max(examples.length, 1)] ?? "";

  useEffect(() => {
    if (paused || still || !examples.length) return;
    const delay = state.phase === "type" ? 45 + Math.random() * 45 : state.phase === "hold" ? 1900 : 22;
    const t = setTimeout(() => {
      setState((s) => {
        const word = examples[s.i % examples.length];
        if (s.phase === "type") return s.n >= word.length ? { ...s, phase: "hold" } : { ...s, n: s.n + 1 };
        if (s.phase === "hold") return { ...s, phase: "erase" };
        return s.n <= 0 ? { i: s.i + 1, n: 0, phase: "type" } : { ...s, n: s.n - 1 };
      });
    }, delay);
    return () => clearTimeout(t);
  }, [state, paused, still, examples]);

  if (still || !examples.length) return { text: current, typing: false };
  return { text: current.slice(0, state.n), typing: true };
}
