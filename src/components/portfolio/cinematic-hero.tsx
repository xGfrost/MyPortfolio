"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function CinematicHero() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  const [active, setActive] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const update = () => {
      const track = trackRef.current, stage = stageRef.current;
      if (track && stage) {
        const rect = track.getBoundingClientRect();
        setActive(rect.top <= 1 && rect.bottom > stage.clientHeight + 2);
        const progress = -rect.top / Math.max(1, track.offsetHeight - stage.clientHeight);
        track.dataset.phase = progress > .72 ? "grid" : progress > .18 ? "ribbon" : "intro";
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);

  useEffect(() => {
    let disposed = false;
    let generation = 0;
    let disposeScene: (() => void) | undefined;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = async () => {
      const attempt = ++generation;
      disposeScene?.();
      disposeScene = undefined;
      if (query.matches) { setFallback(true); return; }
      setFallback(false);
      try {
        const { mountRibbonScene } = await import("./ribbon-scene");
        if (disposed || attempt !== generation || query.matches || !trackRef.current || !stageRef.current || !canvasRef.current) return;
        disposeScene = mountRibbonScene({
          track: trackRef.current,
          stage: stageRef.current,
          canvas: canvasRef.current,
          onFailure: () => { if (!disposed && attempt === generation) setFallback(true); },
        });
      } catch { if (!disposed && attempt === generation) setFallback(true); }
    };
    void start();
    query.addEventListener("change", start);
    return () => { disposed = true; generation++; query.removeEventListener("change", start); disposeScene?.(); };
  }, []);

  return <section className={`hero-track ${fallback ? "hero-fallback" : ""}`} ref={trackRef} aria-label="Introduction">
    <div className="hero-stage" ref={stageRef}>
      <div className="hero-glow" data-ribbon-intro />
      <div className="hero-cross" data-ribbon-intro><span>+</span></div>
      <div className="hero-rule" data-ribbon-rule />
      <h1 className="hero-headline" aria-label="Engineered for reliability">
        <span className="hero-line hero-line-one" data-ribbon-line-one aria-hidden="true"><span className="desktop-headline">ENGINEERED FOR</span><span className="mobile-headline">ENGINEERED FOR</span></span>
        <span className="hero-line hero-line-two" data-ribbon-line-two aria-hidden="true"><span className="desktop-headline">RELIABILITY.</span><span className="mobile-headline">RELIABILITY.</span></span>
      </h1>
      <div className="hero-caption" data-ribbon-caption><span>MUHAMMAD FADEL AKBAR</span><span>BACKEND DEVELOPER</span></div>
      <canvas className="ribbon-canvas" ref={canvasRef} aria-hidden="true" hidden={fallback} />
      <div className="hero-identity" data-ribbon-identity><span className="mono">MUHAMMAD FADEL AKBAR / BACKEND DEVELOPER</span><p>Building reliable foundations<br/>for digital experiences.</p></div>
      {mounted && active && !fallback && createPortal(<div className="hero-controls"><a href="#projects" className="hero-skip mono" onClick={event => {
        event.preventDefault();
        const target = document.getElementById("projects");
        if (target) {
          window.history.pushState({}, "", "#projects");
          window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 90, behavior: "instant" as ScrollBehavior });
          target.focus({ preventScroll: true });
          setActive(false);
        }
      }}>SKIP ANIMATION <span aria-hidden="true">↓</span></a></div>, document.body)}
      {fallback && <a className="fallback-project-link mono" href="#projects">EXPLORE PROJECTS ↓</a>}
      <div className="hero-landing" aria-hidden="true"><span className="mono">SELECTED WORK / OVERVIEW</span><span>Six previews. Seven projects to explore.</span></div>
      <div className="hero-bottom mono"><span>BACKEND / DATABASE / SYSTEM ARCHITECTURE</span><span>SCROLL TO EXPLORE ↓</span></div>
      <div className="ribbon-hover-name" aria-hidden="true" data-ribbon-name />
    </div>
  </section>;
}
