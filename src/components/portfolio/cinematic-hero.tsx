"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);
const SURFACE_WIDTH = 1000;
const SURFACE_HEIGHT = 1600;
// A client-side remount keeps the current page's completed intro. A full load resets this module.
let introStartedInDocument = false;

type Corner = { x: number; y: number };
function faceMatrix(corners: Corner[], width: number, height: number): string | null {
  if (corners.length !== 4) return null;
  const [tl, tr, br, bl] = corners;
  const dx1 = tr.x - br.x, dx2 = bl.x - br.x, dx3 = tl.x - tr.x + br.x - bl.x;
  const dy1 = tr.y - br.y, dy2 = bl.y - br.y, dy3 = tl.y - tr.y + br.y - bl.y;
  const determinant = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(determinant) < .001) return null;
  const g = (dx3 * dy2 - dx2 * dy3) / determinant;
  const h = (dx1 * dy3 - dx3 * dy1) / determinant;
  const a = tr.x - tl.x + g * tr.x, b = bl.x - tl.x + h * bl.x;
  const d = tr.y - tl.y + g * tr.y, e = bl.y - tl.y + h * bl.y;
  const values = [a / width, d / width, 0, g / width, b / height, e / height, 0, h / height, 0, 0, 1, 0, tl.x, tl.y, 0, 1];
  return values.every(Number.isFinite) ? "matrix3d(" + values.join(",") + ")" : null;
}

function Opening({ stage, done }: { stage: React.RefObject<HTMLDivElement>; done: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const welcome = useRef<HTMLDivElement>(null);
  const identity = useRef<HTMLDivElement>(null);
  const welcomeInner = useRef<HTMLDivElement>(null);
  const identityInner = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const skipTween = useRef<gsap.core.Tween | null>(null);
  const finishRef = useRef<() => void>(() => {});
  useGSAP(() => {
    const host = root.current, hero = stage.current;
    if (!host || !hero) return;
    let disposed = false, finished = false;
    let scene: { setProgress: (p: number) => void; getFaceCorners: () => Corner[] | null; getFrontFace: () => { corners: Corner[]; facing: number } | null; dispose: () => void } | undefined;
    let finalFace: Corner[] | null = null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.dataset.monolithActive = "true";
    const blocked = Array.from(document.querySelectorAll<HTMLElement>("main > :not(.hero-track)")).filter(element => !element.hasAttribute("inert"));
    blocked.forEach(element => { element.inert = true; });
    const duration = innerWidth < 700 || (navigator.hardwareConcurrency ?? 8) <= 4 ? 6.5 : 12;
    const state = { time: 0 };
    const span = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t-a)/(b-a)));
    const smooth = (p: number) => p*p*(3-2*p);
    const finish = () => {
      if (finished || disposed) return;
      finished = true;
      skipTween.current?.kill();
      skipTween.current = null;
      timeline.current?.kill();
      scene?.dispose();
      scene = undefined;
      hero.style.removeProperty("transform");
      hero.style.removeProperty("clip-path");
      hero.style.removeProperty("opacity");
      hero.style.removeProperty("pointer-events");
      document.body.style.overflow = previousOverflow;
      delete document.body.dataset.monolithActive;
      blocked.forEach(element => { element.inert = false; });
      done();
    };
    finishRef.current = finish;
    const update = () => {
      if (disposed || finished) return;
      const t = state.time / duration * 12;
      host.dataset.time = t.toFixed(2);
      scene?.setProgress(t / 12);
      const awakening = smooth(span(t, 0, 1.6));
      const sceneVisibility = 1-smooth(span(t, 9.45, 10.45));
      host.style.setProperty("--scene-visibility", String(awakening * sceneVisibility));
      host.style.backgroundColor = "rgba(5,11,16," + sceneVisibility + ")";
      const wi = smooth(span(t, 1.45, 2.2)), wo = 1-smooth(span(t, 3.55, 4.2));
      const ii = smooth(span(t, 3.9, 4.8)), io = 1-smooth(span(t, 6.65, 7.45));
      if (welcome.current) {
        welcome.current.style.opacity = String(wi*wo);
        if (welcomeInner.current) welcomeInner.current.style.clipPath = "inset(" + (1-wi)*100 + "% 0 0 0)";
      }
      if (identity.current) {
        identity.current.style.opacity = String(ii*io);
        if (identityInner.current) identityInner.current.style.clipPath = "inset(" + (1-ii)*100 + "% 0 0 0)";
      }
      if (host.dataset.fallback !== "true") {
        const face = scene?.getFrontFace();
        const matrix = face && face.facing > .08
          ? faceMatrix(face.corners, SURFACE_WIDTH, SURFACE_HEIGHT) : null;
        for (const plane of [welcome.current, identity.current]) {
          if (!plane) continue;
          plane.style.visibility = matrix ? "visible" : "hidden";
          if (matrix) plane.style.transform = matrix;
        }
      }
      const arrival = smooth(span(t, 10.15, 12));
      const projected = scene?.getFaceCorners() ?? finalFace;
      if (sceneVisibility <= .001 && scene) {
        finalFace = projected;
        scene.dispose();
        scene = undefined;
      }
      if (t >= 9.4 && projected && hero.clientWidth && hero.clientHeight) {
        const viewport: Corner[] = [
          { x: 0, y: 0 }, { x: hero.clientWidth, y: 0 },
          { x: hero.clientWidth, y: hero.clientHeight }, { x: 0, y: hero.clientHeight },
        ];
        const corners = projected.map((point, index) => ({
          x: point.x + (viewport[index].x - point.x) * arrival,
          y: point.y + (viewport[index].y - point.y) * arrival,
        }));
        hero.style.transform = faceMatrix(corners, hero.clientWidth, hero.clientHeight) ?? "";
        hero.style.clipPath = "none";
      } else {
        hero.style.transform = "perspective(1400px) scale(" + (.38+.62*arrival) + ") rotateY(" + (-61*(1-arrival)) + "deg)";
        hero.style.clipPath = "inset(50%)";
      }
      hero.style.pointerEvents = "none";
      hero.style.opacity = String(smooth(span(t, 9.4, 9.95)));
      host.style.opacity = String(1-smooth(span(t, 11.6, 12)));
    };
    const start = async () => {
      try {
        if (!canvas.current) throw Error("Missing canvas");
        const { mountMonolithScene } = await import("./monolith-scene");
        if (disposed) return;
        scene = mountMonolithScene(canvas.current, () => {
          host.dataset.fallback = "true";
          for (const plane of [welcome.current, identity.current]) {
            if (!plane) continue;
            plane.style.removeProperty("transform");
            plane.style.removeProperty("visibility");
          }
          scene?.dispose();
          scene = undefined;
        });
      } catch { if (!disposed) host.dataset.fallback = "true"; }
      if (disposed) return;
      const tl = gsap.timeline({ paused: true, onUpdate: update, onComplete: finish });
      tl.to(state, { time: duration, duration, ease: "none" });
      timeline.current = tl;
      update();
      tl.play();
    };
    void start();
    const visibility = () => { if (document.hidden) timeline.current?.pause(); else timeline.current?.play(); };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", visibility);
      timeline.current?.kill();
      skipTween.current?.kill();
      skipTween.current = null;
      scene?.dispose();
      document.body.style.overflow = previousOverflow;
      delete document.body.dataset.monolithActive;
      blocked.forEach(element => { element.inert = false; });
      for (const property of ["transform", "clip-path", "opacity", "pointer-events"]) hero.style.removeProperty(property);
    };
  }, { scope: root });
  const skip = () => {
    const tl = timeline.current;
    if (!tl) { finishRef.current(); return; }
    skipTween.current?.kill();
    skipTween.current = tl.tweenTo(tl.duration(), { duration: .5, ease: "power3.out", onComplete: () => finishRef.current() });
  };
  return <div className="monolith-opening" ref={root} aria-label="Cinematic introduction">
    <canvas ref={canvas} className="monolith-canvas" aria-hidden="true" />
    <div className="monolith-poster" aria-hidden="true"><div className="monolith-poster-stone" /></div>
    <div className="monolith-copy monolith-welcome" ref={welcome} aria-hidden="true"><div className="monolith-copy-inner" ref={welcomeInner}><span>WELCOME TO</span><strong>MY PORTFOLIO.</strong></div></div>
    <div className="monolith-copy monolith-identity" ref={identity} aria-hidden="true"><div className="monolith-copy-inner" ref={identityInner}><strong>MUHAMMAD<br/>FADEL AKBAR.</strong><span>BACKEND DEVELOPER</span></div></div>
    <button type="button" className="monolith-skip" onClick={skip}>Skip Intro</button>
  </div>;
}

export default function CinematicHero() {
  const track = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const introInitialized = useRef(false);
  const [intro, setIntro] = useState<"checking" | "playing" | "done">("checking");
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (!introInitialized.current) {
      introInitialized.current = true;
      if (media.matches || introStartedInDocument) setIntro("done");
      else {
        introStartedInDocument = true;
        setIntro("playing");
      }
    }
    const change = () => { if (media.matches) setIntro("done"); };
    media.addEventListener("change", change);
    return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (intro !== "done") return;
    let disposed = false, generation = 0, destroy: (() => void) | undefined;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const start = async () => {
      const attempt = ++generation;
      destroy?.();
      destroy = undefined;
      if (media.matches) { setFallback(true); return; }
      setFallback(false);
      try {
        const { mountRibbonScene } = await import("./ribbon-scene");
        if (disposed || attempt !== generation || media.matches || !track.current || !stage.current || !canvas.current) return;
        destroy = mountRibbonScene({ track: track.current, stage: stage.current, canvas: canvas.current, onFailure: () => { if (!disposed && attempt === generation) setFallback(true); } });
      } catch { if (!disposed && attempt === generation) setFallback(true); }
    };
    void start();
    media.addEventListener("change", start);
    return () => { disposed = true; generation++; media.removeEventListener("change", start); destroy?.(); };
  }, [intro]);
  return <section className={"hero-track" + (fallback ? " hero-fallback" : "")} ref={track} data-monolith={intro} aria-label="Introduction">
    <div className="hero-stage" ref={stage}>
      <div className="hero-glow" data-ribbon-intro />
      <div className="hero-cross" data-ribbon-intro><span>+</span></div>
      <div className="hero-rule" data-ribbon-rule />
      <h1 className="hero-headline" aria-label="Engineered for reliability">
        <span className="hero-line hero-line-one" data-ribbon-line-one aria-hidden="true"><span className="desktop-headline">ENGINEERED FOR</span><span className="mobile-headline">ENGINEERED FOR</span></span>
        <span className="hero-line hero-line-two" data-ribbon-line-two aria-hidden="true"><span className="desktop-headline">RELIABILITY.</span><span className="mobile-headline">RELIABILITY.</span></span>
      </h1>
      <div className="hero-caption" data-ribbon-caption><span>MUHAMMAD FADEL AKBAR</span><span>BACKEND DEVELOPER</span></div>
      <canvas className="ribbon-canvas" ref={canvas} aria-hidden="true" hidden={fallback || intro !== "done"} />
      <div className="hero-identity" data-ribbon-identity><span className="mono">MUHAMMAD FADEL AKBAR / BACKEND DEVELOPER</span><p>Building reliable foundations<br/>for digital experiences.</p></div>
      {fallback && <a className="fallback-project-link mono" href="#projects">EXPLORE PROJECTS ↓</a>}
      <div className="hero-landing" aria-hidden="true"><span className="mono">SELECTED WORK / OVERVIEW</span><span>Six previews. Seven projects to explore.</span></div>
      <div className="hero-bottom mono"><span>BACKEND / DATABASE / SYSTEM ARCHITECTURE</span><span>SCROLL TO EXPLORE ↓</span></div>
      <div className="ribbon-hover-name" aria-hidden="true" data-ribbon-name />
    </div>
    {intro === "playing" && <Opening stage={stage} done={() => setIntro("done")} />}
  </section>;
}
