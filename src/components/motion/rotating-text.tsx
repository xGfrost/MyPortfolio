"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { motionEase, rotatingTextConfig } from "./motion-config";
import { useMotionPreferences } from "./motion-preferences";

export type TextRotation = "vertical" | "horizontal" | "focus" | "scale";
type Props = {
  phrases: readonly string[];
  ready: boolean;
  style?: TextRotation;
  entranceDuration?: number;
  interval?: number;
  duration?: number;
  initialDelay?: number;
  direction?: 1 | -1;
  stagger?: "words" | "characters";
};

/** All phrases size a single grid cell, including on the server. No measurement flash. */
export default function RotatingText({ phrases, ready, style = "vertical", entranceDuration = 1.2, interval = rotatingTextConfig.interval, duration = rotatingTextConfig.transitionDuration, initialDelay = rotatingTextConfig.initialDelay, direction = 1, stagger }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { amount: .15 });
  const { running, reduced } = useMotionPreferences();
  const [swap, setSwap] = useState<{ current: number; previous: number | null }>({ current: 0, previous: null });
  const progress = useMotionValue(1);
  const remaining = useRef(entranceDuration * 1000 + initialDelay);
  const active = running && inView && ready && phrases.length > 1;
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setTimeout>;
    let due = 0;
    const schedule = (delay: number) => {
      due = performance.now() + delay;
      timer = setTimeout(() => {
        setSwap(value => ({ current: (value.current + 1) % phrases.length, previous: value.current }));
        schedule(Math.max(interval, duration * 1000 + 600));
      }, delay);
    };
    schedule(remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, due - performance.now());
    };
  }, [active, interval, duration, phrases.length]);

  const phrase = phrases[reduced ? 0 : swap.current] ?? "";
  const travel = direction * 105;
  // Keep BOTH opacities in Framer's preRender phase; a direct progress style
  // would update one layer a frame before its derived complement.
  const incomingOpacity = useTransform(progress, value => value);
  const outgoingOpacity = useTransform(progress, value => 1 - value);
  const outgoingVisibility = useTransform(progress, value => value >= 1 ? "hidden" : "visible");
  const incomingX = useTransform(progress, [0, 1], [style === "horizontal" ? direction * 42 : 0, 0]);
  const outgoingX = useTransform(progress, [0, 1], [0, style === "horizontal" ? -direction * 42 : 0]);
  const incomingY = useTransform(progress, [0, 1], style === "horizontal" ? ["0px", "0px"] : style === "focus" ? [`${direction * 18}px`, "0px"] : [`${travel}%`, "0%"]);
  const outgoingY = useTransform(progress, [0, 1], style === "horizontal" ? ["0px", "0px"] : style === "focus" ? ["0px", `${-direction * 18}px`] : ["0%", `${-travel}%`]);
  const incomingScale = useTransform(progress, [0, 1], [style === "scale" ? .97 : 1, 1]);
  const outgoingScale = useTransform(progress, [0, 1], [1, style === "scale" ? .985 : 1]);
  const incomingBlur = useTransform(progress, value => `blur(${style === "focus" ? (1 - value) * 5 : 0}px)`);
  const outgoingBlur = useTransform(progress, value => `blur(${style === "focus" ? value * 4 : 0}px)`);
  // Subscribe all derived values BEFORE resetting the clock in this layout effect.
  // Framer 11 reinstalls those subscriptions on each commit.
  useLayoutEffect(() => {
    if (swap.previous === null || reduced) { progress.set(1); return; }
    progress.set(0);
    const animation = animate(progress, 1, { duration, ease: motionEase.cinematic });
    return () => animation.stop();
  }, [swap, reduced, progress, duration]);
  return <span ref={ref} className={`rotating-slot rotation-${style}`} aria-hidden="true" data-phrase={phrase} data-running={active}>
    {phrases.map(item => <span key={item} className="rotation-sizer">{item}</span>)}
    {reduced ? <span className="rotating-phrase">{phrases[0]}</span> : <>
      <motion.span className="rotating-phrase rotating-outgoing" style={{ opacity: outgoingOpacity, visibility: outgoingVisibility, x: outgoingX, y: outgoingY, scale: outgoingScale, filter: outgoingBlur }}>{swap.previous === null ? "" : phrases[swap.previous]}</motion.span>
      <motion.span className="rotating-phrase rotating-incoming" style={{ opacity: incomingOpacity, x: incomingX, y: incomingY, scale: incomingScale, filter: incomingBlur }}>
        {stagger ? (stagger === "words" ? phrase.split(/(\s+)/) : Array.from(phrase)).map((part, i) => <RotatingSegment key={i} progress={progress} index={i} duration={duration}>{part}</RotatingSegment>) : phrase}
      </motion.span>
    </>}
  </span>;
}

function RotatingSegment({ progress, index, duration, children }: { progress: MotionValue<number>; index: number; duration: number; children: string }) {
  const delay = Math.min(index * rotatingTextConfig.stagger / duration, .25);
  const opacity = useTransform(progress, [delay, 1], [0, 1]);
  const y = useTransform(progress, [delay, 1], ["20%", "0%"]);
  return <motion.span className="rotation-segment" style={{ opacity, y }}>{children}</motion.span>;
}
