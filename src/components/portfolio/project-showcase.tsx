"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { previewFor, projects, type Project } from "@/lib/project-data";
import { AnimatedHeading, MotionReveal, SectionLabel } from "@/components/motion/animated-heading";
import { kineticPhrases, motionDuration, motionEase, projectSpring } from "@/components/motion/motion-config";

const LAST_PROJECT = projects.length - 1;
const stops = projects.flatMap((_, i) => i === LAST_PROJECT ? [1] : [i / LAST_PROJECT, (i + .64) / LAST_PROJECT]);
const positions = projects.flatMap((_, i) => i === LAST_PROJECT ? [i] : [i, i]);

function ProjectSlide({ project, index, cinematic, position, entrance, onFocus }: { project: Project; index: number; cinematic: boolean; position: MotionValue<number>; entrance: MotionValue<string>; onFocus: () => void }) {
  const distance = useTransform(position, value => Math.min(1, Math.abs(value - index)));
  const scale = useTransform(distance, [0, 1], [1, .965]);
  const mask = useTransform(distance, [0, 1], ["inset(0% 0% 0% 0%)", "inset(0% 4% 0% 4%)"]);
  const titleY = useTransform(distance, [0, 1], [0, 14]);
  const titleRestY = useTransform(distance, [0, 1], [0, 22]);
  const copyY = useTransform(distance, [0, 1], [0, 16]);
  const opacity = useTransform(distance, [0, .5, 1], [1, .9, .5]);
  const [first, ...rest] = project.title.split(" ");
  return <article className="project-row" aria-label={`${index + 1} of ${projects.length}: ${project.title}`} onFocusCapture={onFocus}>
    <motion.a className="project-image" href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title}`} style={cinematic && index === 0 ? { clipPath: entrance } : undefined}>
      <motion.div className="project-image-surface" style={cinematic ? { scale, clipPath: mask } : undefined}><Image src={previewFor(project)} alt={`${project.title} project screenshot`} fill sizes="(max-width: 760px) 100vw, 60vw" loading={index === 0 ? "eager" : "lazy"} /></motion.div><span className="project-image-action" aria-hidden="true">VIEW PROJECT ↗</span>
    </motion.a>
    <div className="project-copy">
      <div className="project-index mono"><span>{String(index + 1).padStart(2, "0")} / 07</span><span>PROJECT</span></div>
      <h3><motion.span className="project-title-phrase" style={cinematic ? { y: titleY, opacity } : undefined}>{first}</motion.span>{rest.length > 0 && <> <motion.span className="project-title-phrase" style={cinematic ? { y: titleRestY, opacity } : undefined}>{rest.join(" ")}</motion.span></>}</h3>
      <motion.div className="project-details" style={cinematic ? { y: copyY, opacity } : undefined}><p>{project.description}</p><div className="project-tech mono">{project.tech.map(tech => <span key={tech}>{tech}</span>)}</div><a className="text-link mono" href={project.link} target="_blank" rel="noopener noreferrer">EXPLORE PROJECT <span aria-hidden="true">↗</span></a></motion.div>
    </div>
  </article>;
}

export default function ProjectShowcase() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const currentRef = useRef(0);
  const [desktop, setDesktop] = useState(false);
  const [list, setList] = useState(false);
  const [current, setCurrent] = useState(0);
  const reduced = useReducedMotion();
  const cinematic = desktop && !reduced && !list;
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const rawPosition = useTransform(scrollYProgress, stops, positions);
  // One time-based spring for DOM slides only. The Three.js ribbon has its own interpolation.
  const position = useSpring(rawPosition, projectSpring);
  const x = useTransform(position, value => `${-Math.max(0, Math.min(LAST_PROJECT, value)) * 100}%`);
  const { scrollYProgress: introProgress } = useScroll({ target: intro, offset: ["start 90%", "end 60%"] });
  const entrance = useTransform(introProgress, [0, 1], ["inset(12% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  useEffect(() => {
    const query = matchMedia("(min-width: 1100px) and (min-height: 650px)");
    const update = () => setDesktop(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useMotionValueEvent(position, "change", value => {
    const index = Math.max(0, Math.min(LAST_PROJECT, Math.round(value)));
    if (cinematic && index !== currentRef.current) { currentRef.current = index; setCurrent(index); }
  });
  useEffect(() => {
    if (!cinematic) return;
    for (const index of [current - 1, current + 1]) {
      if (!projects[index]) continue;
      const adjacent = new window.Image();
      adjacent.src = previewFor(projects[index]);
    }
  }, [current, cinematic]);
  useEffect(() => {
    rail.current?.querySelectorAll<HTMLElement>("article").forEach((article, index) => {
      // Browsers keep the inactive links out of keyboard and accessibility navigation.
      if (cinematic && index !== current && article.contains(document.activeElement)) {
        stage.current?.querySelectorAll<HTMLButtonElement>(".project-pagers button")[current]?.focus({ preventScroll: true });
      }
      article.inert = cinematic && index !== current;
    });
  }, [cinematic, current]);

  const go = (index: number, focusAlignment = false) => {
    if (!track.current || !stage.current) return;
    const next = Math.max(0, Math.min(LAST_PROJECT, index));
    const top = track.current.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: top + (track.current.offsetHeight - innerHeight) * (next / LAST_PROJECT), behavior: "instant" as ScrollBehavior });
    if (focusAlignment) { position.jump(next); currentRef.current = next; setCurrent(next); }
  };
  const toggleList = () => {
    setList(value => !value);
    requestAnimationFrame(() => document.getElementById("projects")?.scrollIntoView({ behavior: "instant" as ScrollBehavior }));
  };

  return <section className="section projects-section" id="projects" aria-labelledby="projects-heading" tabIndex={-1}>
    <SectionLabel index="01">PROJECT ARCHIVE</SectionLabel>
    <div className="section-intro" ref={intro}><AnimatedHeading id="projects-heading" lines={["SELECTED", "WORK."]} variant="focus" rotatingPhrases={kineticPhrases.projects} rotation="scale"/><MotionReveal className="project-intro-copy" delay={.12}><p>Projects built across backend systems, connected platforms, and useful digital tools.</p></MotionReveal></div>
    {desktop && !reduced && <MotionReveal className="project-mode"><span className="mono">07 PROJECTS / {list ? "FULL ARCHIVE" : "SCROLL TO ADVANCE"}</span><button className="text-button mono" type="button" aria-pressed={list} onClick={toggleList}>{list ? "CINEMATIC VIEW" : "VIEW AS LIST"} <span aria-hidden="true">↗</span></button></MotionReveal>}
    <div ref={track} className={`project-track ${cinematic ? "project-track-cinematic" : ""}`}>
      <div ref={stage} className="project-stage">
        <motion.div ref={rail} className="project-list" style={cinematic ? { x } : { x: 0 }}>
          {projects.map((project, index) => <ProjectSlide key={project.title} project={project} index={index} cinematic={!!cinematic} position={position} entrance={entrance} onFocus={() => { if (cinematic) go(index, true); }} />)}
        </motion.div>
        {cinematic && <div className="project-controls"><div className="project-pagers">{projects.map((project, index) => <button key={project.title} type="button" aria-label={`Go to project ${index + 1}: ${project.title}`} aria-current={current === index ? "step" : undefined} onClick={() => go(index)}><span>{String(index + 1).padStart(2, "0")}</span></button>)}</div><div className="project-arrows"><button type="button" aria-label="Previous project" disabled={current === 0} onClick={() => go(current - 1)}>←</button><span className="mono" aria-live="polite"><motion.span key={current} initial={false} animate={{ opacity: [.65, 1], y: [3, 0] }} transition={{ duration: motionDuration.interaction, ease: motionEase.cinematic }}>{String(current + 1).padStart(2, "0")}</motion.span> / 07</span><button type="button" aria-label="Next project" disabled={current === LAST_PROJECT} onClick={() => go(current + 1)}>→</button></div></div>}
      </div>
    </div>
  </section>;
}
