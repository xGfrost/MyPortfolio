"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useMotionPreferences } from "@/components/motion/motion-preferences";
import { motionEase } from "@/components/motion/motion-config";

const spring = { stiffness: 100, damping: 25, mass: .5 };

/** Three photographic/editorial planes; the source person and location remain unchanged. */
export default function InteractivePortrait() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: .08 });
  const { running, reduced } = useMotionPreferences();
  const [finePointer, setFinePointer] = useState(false);
  const px = useMotionValue(0), py = useMotionValue(0);
  const x = useSpring(px, spring), y = useSpring(py, spring);
  const foregroundX = useTransform(x, [-1, 1], [-8, 8]);
  const foregroundY = useTransform(y, [-1, 1], [-6, 6]);
  const backgroundX = useTransform(x, [-1, 1], [5, -5]);
  const backgroundY = useTransform(y, [-1, 1], [3, -3]);
  const rotateX = useTransform(y, [-1, 1], [2, -2]);
  const rotateY = useTransform(x, [-1, 1], [-2, 2]);
  const lightX = useTransform(x, [-1, 1], [-60, 60]);
  const lightY = useTransform(y, [-1, 1], [-40, 40]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scrollY = useTransform(scrollYProgress, [0, 1], [-8, 8]);
  const interactive = finePointer && running && inView;
  useEffect(() => {
    const query = matchMedia("(hover: hover) and (pointer: fine)");
    const change = () => setFinePointer(query.matches);
    change(); query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);
  useEffect(() => { if (!interactive) { px.set(0); py.set(0); } }, [interactive, px, py]);
  const reset = () => { px.set(0); py.set(0); };
  return <motion.figure ref={ref} className="about-portrait layered-portrait" data-running={running && inView} data-interactive={interactive}
    onPointerMove={event => {
      if (!interactive || event.pointerType === "touch") return;
      const bounds = event.currentTarget.getBoundingClientRect();
      px.set(Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1)));
      py.set(Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1)));
    }} onPointerLeave={reset} onPointerCancel={reset}
    initial={false} whileInView={reduced ? undefined : { opacity: [.7, 1] }} viewport={{ once: true, amount: .08 }} transition={{ duration: .9, ease: motionEase.cinematic }}>
    <motion.div className="portrait-landscape" aria-hidden="true" style={reduced ? undefined : { x: backgroundX, y: backgroundY }}><Image src="/previews/Fadel.webp" alt="" fill sizes="(max-width: 760px) 90vw, 42vw" /></motion.div>
    <div className="portrait-grid" aria-hidden="true" />
    <motion.div className="portrait-light" aria-hidden="true" style={reduced ? undefined : { x: lightX, y: lightY }} />
    <div className="portrait-marquee" aria-hidden="true"><div className="portrait-marquee-track">{[0, 1].map(index => <span key={index}>MUHAMMAD FADEL AKBAR <small>BACKEND DEVELOPER</small></span>)}</div></div>
    <motion.div className="portrait-photo-depth" style={reduced ? undefined : { x: foregroundX, y: finePointer ? foregroundY : running ? scrollY : 0, rotateX, rotateY }}>
      <motion.div className="portrait-photo" initial={false} whileInView={reduced ? undefined : { clipPath: ["inset(0 0 14% 0)", "inset(0 0 0% 0)"], y: [18, 0], scale: [1.035, 1] }} viewport={{ once: true, amount: .1 }} transition={{ duration: 1.15, delay: .08, ease: motionEase.cinematic }}>
        <Image src="/images/about-portrait.webp" alt="Muhammad Fadel Akbar in the green hills of Indonesia" fill sizes="(max-width: 760px) 72vw, 32vw" />
      </motion.div>
    </motion.div>
    <div className="portrait-frame" aria-hidden="true"><i/><i/><i/><i/></div>
    <span className="portrait-index mono" aria-hidden="true">02 / THE DEVELOPER</span>
    <figcaption className="portrait-caption mono"><span>MUHAMMAD FADEL AKBAR</span><span>BAUBAU, INDONESIA</span></figcaption>
  </motion.figure>;
}
