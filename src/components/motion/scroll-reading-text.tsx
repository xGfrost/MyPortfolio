"use client";

import { useMemo, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { readingColor } from "./motion-config";

function ReadingPhrase({ text, index, count, progress, reduced }: { text: string; index: number; count: number; progress: MotionValue<number>; reduced: boolean }) {
  const start = index / count * .65;
  const color = useTransform(progress, [start, start + .14, start + .28], [readingColor.muted, /backend|architectures/.test(text) ? "#bfd2e5" : "#bfc4cb", readingColor.foreground]);
  return <motion.span className="reading-phrase" style={{ color: reduced ? readingColor.foreground : color }}>{text}</motion.span>;
}

/** Six-word phrases retain the original whitespace and natural inline text semantics. */
export default function ScrollReadingText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "end 80%"] });
  const phrases = useMemo(() => {
    const words = text.match(/\S+\s*/g) ?? [text];
    const result: string[] = [];
    for (let i = 0; i < words.length; i += 6) result.push(words.slice(i, i + 6).join(""));
    return result;
  }, [text]);
  return <p ref={ref} className="scroll-reading-text">{phrases.map((phrase, index) => <ReadingPhrase key={index} text={phrase} index={index} count={phrases.length} progress={scrollYProgress} reduced={!!reduced} />)}</p>;
}
