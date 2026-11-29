"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useMotionPreferences } from "@/components/motion/motion-preferences";

export default function AmbientBackground() {
  const { reduced, running } = useMotionPreferences();
  const x = useMotionValue(0), y = useMotionValue(0);
  const smoothX = useSpring(x, { stiffness: 35, damping: 25 });
  const smoothY = useSpring(y, { stiffness: 35, damping: 25 });
  useEffect(() => {
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const move = (event: PointerEvent) => {
      if (!running || !pointer.matches) return;
      x.set((event.clientX / innerWidth - .5) * 110);
      y.set((event.clientY / innerHeight - .5) * 80);
    };
    if (!running) { x.set(0); y.set(0); }
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); };
  }, [running, x, y]);
  return <div className="ambient-background" aria-hidden="true" data-paused={!running}><div className="ambient-drift" /><motion.div className="ambient-cursor" style={reduced ? undefined : { x: smoothX, y: smoothY }} /><div className="ambient-grain" /></div>;
}
