"use client";

import { useEffect, useRef, useState } from "react";

export default function CinematicHero() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    let disposed = false;
    let disposeScene: (() => void) | undefined;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = async () => {
      disposeScene?.();
      disposeScene = undefined;
      if (query.matches) { setFallback(true); return; }
      setFallback(false);
      try {
        const { mountRibbonScene } = await import("./ribbon-scene");
        if (disposed || !trackRef.current || !stageRef.current || !canvasRef.current) return;
        disposeScene = mountRibbonScene({
          track: trackRef.current,
          stage: stageRef.current,
          canvas: canvasRef.current,
          onFailure: () => setFallback(true),
        });
      } catch { if (!disposed) setFallback(true); }
    };
    void start();
    query.addEventListener("change", start);
    return () => { disposed = true; query.removeEventListener("change", start); disposeScene?.(); };
  }, []);

  return <section className={`hero-track ${fallback ? "hero-fallback" : ""}`} ref={trackRef} aria-label="Introduction">
    <div className="hero-stage" ref={stageRef}>
      <div className="hero-glow" data-ribbon-intro />
      <div className="hero-cross" data-ribbon-intro><span>+</span></div>
      <div className="hero-rule" data-ribbon-rule />
      <h1 className="hero-headline" aria-label="Engineered for reliability">
        <span className="hero-line hero-line-one" data-ribbon-line-one aria-hidden="true"><span className="desktop-headline">ENGINEERED FOR</span><span className="mobile-headline">BACKEND</span></span>
        <span className="hero-line hero-line-two" data-ribbon-line-two aria-hidden="true"><span className="desktop-headline">RELIABILITY.</span><span className="mobile-headline">ENGINEER.</span></span>
      </h1>
      <div className="hero-caption" data-ribbon-caption><span>MUHAMMAD FADEL AKBAR</span><span>BACKEND DEVELOPER</span></div>
      {!fallback && <canvas className="ribbon-canvas" ref={canvasRef} aria-hidden="true" />}
      <div className="hero-identity" data-ribbon-identity><span className="mono">MUHAMMAD FADEL AKBAR / BACKEND DEVELOPER</span><p>Building reliable foundations<br/>for digital experiences.</p></div>
      <a href="#projects" className="hero-skip mono" onClick={event => {
        event.preventDefault();
        const target = document.getElementById("projects");
        if (target) {
          window.history.pushState({}, "", "#projects");
          window.scrollTo({ top: target.offsetTop, behavior: "instant" as ScrollBehavior });
        }
      }}>SKIP ANIMATION ↘</a>
      <div className="hero-bottom mono"><span>BACKEND / DATABASE / SYSTEM ARCHITECTURE</span><span>SCROLL TO EXPLORE ↓</span></div>
      <div className="ribbon-hover-name" aria-hidden="true" data-ribbon-name />
    </div>
  </section>;
}
