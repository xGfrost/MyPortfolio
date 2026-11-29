"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Scrollspy } from "@/components/reui/scrollspy";
import Avatar from "./avatar";
import { motionEase, motionDuration } from "@/components/motion/motion-config";
import { MotionPauseControl } from "@/components/motion/motion-preferences";

const links = [
  { label: "Work", id: "projects" },
  { label: "About", id: "about" },
  { label: "Technologies", id: "technologies" },
  { label: "Contact", id: "contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const documentRef = useRef<Document | null>(null);
  const menuRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { documentRef.current = document; }, []);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 761px)");
    const closeAtDesktop = () => {
      if (!desktop.matches) return;
      const active = document.activeElement;
      const moveFocus = !!active && (document.getElementById("mobile-navigation")?.contains(active) || active === menuRef.current);
      const href = active?.getAttribute("href");
      setOpen(false);
      if (moveFocus) {
        const destination = Array.from(document.querySelectorAll<HTMLAnchorElement>(".desktop-nav a")).find(link => link.getAttribute("href") === href) ?? document.querySelector<HTMLAnchorElement>(".wordmark");
        destination?.focus({ preventScroll: true });
      }
    };
    desktop.addEventListener("change", closeAtDesktop);
    return () => desktop.removeEventListener("change", closeAtDesktop);
  }, []);
  useEffect(() => {
    if (!open) return;
    const focusFrame = requestAnimationFrame(() => document.querySelector<HTMLAnchorElement>("#mobile-navigation a")?.focus());
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); menuRef.current?.focus(); }
      if (event.key === "Tab") {
        const items = [menuRef.current, ...Array.from(document.querySelectorAll<HTMLAnchorElement>("#mobile-navigation a"))].filter(Boolean) as HTMLElement[];
        const first = items[0], last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener("keydown", close);
    return () => { cancelAnimationFrame(focusFrame); document.removeEventListener("keydown", close); };
  }, [open]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return <header className="site-header">
    <a href="#home" className="wordmark" aria-label="Muhammad Fadel Akbar, back to top"><Avatar /><small>BACKEND DEVELOPER</small></a>
    <Scrollspy className="desktop-nav" targetRef={documentRef} offset={96} smooth={!reduced} history={false}>
      {links.map(({ label, id }) => <a key={id} href={`#${id}`} data-scrollspy-anchor={id}>{label}</a>)}
    </Scrollspy>
    <div className="header-actions">
      <MotionPauseControl />
      <a className="header-contact" href="mailto:fadelakbar528@gmail.com">LET&apos;S TALK <span aria-hidden="true">↗</span></a>
      <button ref={menuRef} className="menu-toggle" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(value => !value)}><span>{open ? "CLOSE" : "MENU"}</span><span className="menu-icon" aria-hidden="true"><i/><i/></span></button>
    </div>
    <AnimatePresence>{open && <motion.nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: reduced ? 0 : motionDuration.interaction, ease: motionEase.cinematic }}>
      <div className="mobile-menu-identity"><Avatar /><span>Muhammad Fadel Akbar</span></div>
      {links.map(({ label, id }, index) => <a href={`#${id}`} key={id} onClick={() => { setOpen(false); requestAnimationFrame(() => { const target = document.getElementById(id); target?.setAttribute("tabindex", "-1"); target?.focus({ preventScroll: true }); }); }}><span className="mono">0{index + 1}</span>{label}<span aria-hidden="true">↗</span></a>)}
    </motion.nav>}</AnimatePresence>
  </header>;
}
