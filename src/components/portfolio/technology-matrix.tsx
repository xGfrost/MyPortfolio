"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AnimatedHeading, cinematicEase, SectionLabel } from "@/components/motion/animated-heading";
import { kineticPhrases, motionDuration } from "@/components/motion/motion-config";
import { technologies } from "@/lib/technology-data";

function ExternalArrow() {
  return <svg className="technology-arrow" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12 12 4M4 4h8v8" stroke="currentColor" strokeWidth="1.2" /></svg>;
}

export default function TechnologyMatrix() {
  const [selected, setSelected] = useState(4);
  const reduced = useReducedMotion();
  const tech = technologies[selected];
  const captionAnimation = reduced ? undefined : { opacity: [.55, 1], y: [5, 0] };
  return <section className="section skills-section" id="technologies" aria-labelledby="skills-heading" style={{ "--tech-accent": tech.color } as CSSProperties}>
    <SectionLabel index="03">TECHNICAL TOOLKIT</SectionLabel>
    <div className="technology-layout">
      <div className="technology-feature">
        <AnimatedHeading id="skills-heading" lines={["TOOLS OF", "THE TRADE."]} variant="words" rotatingPhrases={kineticPhrases.technologies} rotation="horizontal" />
        <div className="technology-stage" aria-hidden="true">
          <motion.div className="technology-light" initial={false} animate={{ backgroundColor: tech.color }} transition={{ duration: reduced ? 0 : .4 }} />
          <motion.span className="tech-axis tech-axis-x" initial={false} whileInView={reduced ? undefined : { scaleX: [.15, 1] }} viewport={{ once: true }} transition={{ duration: .8, ease: cinematicEase }}/><motion.span className="tech-axis tech-axis-y" initial={false} whileInView={reduced ? undefined : { scaleY: [.15, 1] }} viewport={{ once: true }} transition={{ duration: .8, ease: cinematicEase }}/><span className="tech-orbit"/>
          <div className="featured-logo-backplate" />
          <AnimatePresence initial={false}><motion.div key={tech.icon} className="featured-logo" initial={reduced ? false : { opacity: 0, scale: .94, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: reduced ? 1 : .97, y: reduced ? 0 : -6 }} transition={{ duration: reduced ? 0 : .3, ease: cinematicEase }}><Image src={`/icons/${tech.icon}.svg`} width={160} height={160} alt="" /></motion.div></AnimatePresence>
          <span className="tech-coordinate mono"><motion.span key={selected} initial={false} animate={captionAnimation} transition={{ duration: motionDuration.interaction, ease: cinematicEase }}>{String(selected + 1).padStart(2, "0")}</motion.span> / 12</span>
        </div>
        <div className="featured-caption" data-technology={tech.name}><motion.span key={tech.name} initial={false} animate={captionAnimation} transition={{ duration: motionDuration.interaction, ease: cinematicEase }}>{tech.name}</motion.span><motion.span className="mono" key={tech.name + tech.group} initial={false} animate={captionAnimation} transition={{ duration: motionDuration.interaction, ease: cinematicEase }}>{tech.group}</motion.span></div>
      </div>
      <div className="technology-directory"><p className="technology-instruction">A toolkit for the interface, the server, and everything in between.<span className="mono" id="technology-instructions">HOVER OR FOCUS TO PREVIEW. OPEN DOCS ↗<br/>USE PREVIEW FOR A CLOSER LOOK.</span></p>
        <div className="technology-matrix" aria-label="Technology documentation and previews">{technologies.map((item, index) => <motion.div className="technology-cell" key={item.name} initial={false} whileInView={reduced ? undefined : { opacity: [.65, 1], y: [10, 0] }} viewport={{ once: true, margin: "0px 0px 8% 0px" }} transition={{ duration: .5, delay: (index % 4) * .065, ease: cinematicEase }}>
          <a className="skill-row" href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${item.name}: open documentation in a new tab`} data-selected={selected === index} onPointerEnter={event => { if (event.pointerType === "mouse" || event.pointerType === "pen") setSelected(index); }} onFocus={() => setSelected(index)} onClick={() => setSelected(index)}>
            <span className="mono skill-number">{String(index + 1).padStart(2, "0")}</span><Image src={`/icons/${item.icon}.svg`} width={32} height={32} alt="" /><span className="skill-name">{item.name}</span><span className="skill-category mono">{item.group}</span><ExternalArrow />
          </a>
          <button className="technology-preview mono" type="button" aria-label={`Preview ${item.name}`} aria-pressed={selected === index} onFocus={() => setSelected(index)} onClick={() => setSelected(index)}>PREVIEW</button>
        </motion.div>)}</div>
      </div>
    </div>
  </section>;
}
