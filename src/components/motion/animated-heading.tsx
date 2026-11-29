"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform, type TargetAndTransition } from "framer-motion";
import { motionDuration, motionEase } from "./motion-config";
import RotatingText, { type TextRotation } from "./rotating-text";

export const cinematicEase = motionEase.cinematic;
type HeadingMotion = "opposite" | "focus" | "words" | "cascade";

/** SSR and failed-observer defaults stay visible. Only the first observed entrance plays. */
export function AnimatedHeading({ id, lines, className = "", variant = "focus", rotatingPhrases, rotation = "vertical" }: { id: string; lines: string[]; className?: string; variant?: HeadingMotion; rotatingPhrases?: readonly string[]; rotation?: TextRotation }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const entered = useInView(ref, { once: true, margin: "0px 0px 8% 0px", amount: .12 });
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "end 55%"] });
  const color = useTransform(scrollYProgress, [.1, .85], ["#a4a8b0", "#b9d9ff"]);
  const drift = useTransform(scrollYProgress, [0, .55, 1], [10, 0, 0]);
  const animateLine = (index: number): TargetAndTransition => {
    if (!entered || reduced) return { x: "0%", y: "0%", opacity: 1, filter: "blur(0px)" };
    if (variant === "opposite") return { x: [index === 0 ? "var(--opposite-left, -65%)" : "var(--opposite-right, 65%)", "0%"], opacity: [.2, 1] };
    if (variant === "focus" && index === 0) return { x: [-40, 0], opacity: [.35, 1], filter: ["blur(3px)", "blur(0px)"] };
    if (variant === "cascade" && index === 1) return { x: ["-7%", "0%"], y: ["25%", "0%"], opacity: [.3, 1] };
    return { y: ["105%", "0%"], opacity: [.3, 1] };
  };
  let wordIndex = 0;
  return <h2 id={id} ref={ref} aria-label={lines.join(" ")} data-motion={variant} data-revealed={entered || reduced ? "true" : "false"} className={`animated-heading kinetic-heading ${className}`}>
    {lines.map((line, index) => <span className="heading-mask" key={line}>
      <motion.span className="heading-drift" style={variant === "opposite" && !reduced ? { x: drift } : undefined}>
        {index === lines.length - 1 && rotatingPhrases ? <motion.span className="kinetic-line rotating-line" initial={false} animate={animateLine(index)} transition={{ duration: 1.05, delay: index * .15, ease: cinematicEase }}>
          <RotatingText phrases={rotatingPhrases} ready={entered} style={rotation} entranceDuration={1.05 + index * .15} />
        </motion.span> : variant === "words" ? <motion.span className="heading-word-line" style={index === lines.length - 1 ? { color: reduced ? "#b9d9ff" : color } : undefined}>
          {line.split(" ").map((word, position) => {
            const delay = wordIndex++ * .08;
            return <span key={word + position}>{position > 0 ? " " : ""}<span className="word-mask"><motion.span className="heading-word" initial={false} animate={entered && !reduced ? { y: ["105%", "0%"], x: [-3, 0], opacity: [.3, 1] } : { y: "0%", x: 0, opacity: 1 }} transition={{ duration: motionDuration.reveal, delay, ease: cinematicEase }}>{word}</motion.span></span></span>;
          })}
        </motion.span> : <motion.span className={`kinetic-line ${variant === "focus" && index === 0 ? "focus-line" : ""}`} initial={false} animate={animateLine(index)} transition={{ duration: variant === "cascade" ? .98 : variant === "opposite" ? 1.05 : .9, delay: index * (variant === "opposite" ? .15 : .13), ease: cinematicEase }} style={index === lines.length - 1 ? { color: reduced ? "#b9d9ff" : color } : undefined}>{line}</motion.span>}
      </motion.span>
    </span>)}
  </h2>;
}

export function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return <div className="section-label mono"><motion.span initial={false} whileInView={reduced ? undefined : { opacity: [.55, 1], y: [5, 0] }} viewport={{ once: true, margin: "0px 0px 8% 0px" }} transition={{ duration: .5, ease: cinematicEase }}>{index} / {children}</motion.span><motion.span className="section-label-rule" initial={false} whileInView={reduced ? undefined : { scaleX: [.12, 1] }} viewport={{ once: true }} transition={{ duration: .9, ease: cinematicEase }} /></div>;
}

export function MotionReveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduced = useReducedMotion();
  return <motion.div className={className} initial={false} whileInView={reduced ? undefined : { opacity: [.65, 1], y: [14, 0] }} viewport={{ once: true, amount: .1 }} transition={{ duration: .65, delay, ease: cinematicEase }}>{children}</motion.div>;
}
