"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const MotionPreferences = createContext({ paused: false, reduced: false, visible: true, running: true, toggle: () => {} });

/** Shared preference for continuous decoration; interactions and native scroll stay independent. */
export function MotionPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  // Framer Motion 11's hook snapshots the setting at mount; also honor live OS changes.
  const [reduced, setReduced] = useState(false);
  const toggle = useCallback(() => setPaused(value => !value), []);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(query.matches);
    change();
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    const visibility = () => setVisible(!document.hidden);
    visibility();
    document.addEventListener("visibilitychange", visibility);
    return () => document.removeEventListener("visibilitychange", visibility);
  }, []);
  const running = !paused && !reduced && visible;
  const value = useMemo(() => ({ paused, reduced, visible, running, toggle }), [paused, reduced, visible, running, toggle]);
  return <MotionPreferences.Provider value={value}>{children}</MotionPreferences.Provider>;
}

export function useMotionPreferences() { return useContext(MotionPreferences); }

export function MotionPauseControl() {
  const { paused, reduced, toggle } = useMotionPreferences();
  return <button className="motion-pause mono" type="button" onClick={toggle} disabled={reduced} aria-pressed={paused || reduced} aria-label={reduced ? "Motion reduced by system preference" : paused ? "Resume continuous motion" : "Pause continuous motion"} title={reduced ? "Reduced motion enabled" : paused ? "Resume motion" : "Pause motion"}>
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">{paused || reduced ? <path d="m7 4 8 6-8 6V4Z" stroke="currentColor" strokeWidth="1.3"/> : <path d="M7 4v12M13 4v12" stroke="currentColor" strokeWidth="1.8"/>}</svg><span>{paused || reduced ? "STILL" : "MOTION"}</span>
  </button>;
}
