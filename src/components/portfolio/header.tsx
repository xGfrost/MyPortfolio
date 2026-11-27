"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Scrollspy } from "@/components/reui/scrollspy";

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
  useEffect(() => { documentRef.current = document; }, []);
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return <header className="site-header">
    <a href="#home" className="wordmark" aria-label="Muhammad Fadel Akbar, back to top">FADEL<span className="accent">.</span><small>BACKEND DEVELOPER</small></a>
    <Scrollspy className="desktop-nav" targetRef={documentRef} offset={96} smooth={false} history={false}>
      {links.map(({ label, id }) => <a key={id} href={`#${id}`} data-scrollspy-anchor={id}>{label}</a>)}
    </Scrollspy>
    <div className="header-actions">
      <a className="header-contact" href="mailto:fadelakbar528@gmail.com">LET&apos;S TALK <span aria-hidden="true">↗</span></a>
      <button className="menu-toggle" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(value => !value)}><span>{open ? "CLOSE" : "MENU"}</span><span className="menu-icon" aria-hidden="true"><i/><i/></span></button>
    </div>
    <AnimatePresence>{open && <motion.nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile navigation" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: reduced ? 0 : .3, ease: [.22, 1, .36, 1] }}>
      {links.map(({ label, id }, index) => <a href={`#${id}`} key={id} onClick={() => setOpen(false)}><span className="mono">0{index + 1}</span>{label}<span aria-hidden="true">↗</span></a>)}
    </motion.nav>}</AnimatePresence>
  </header>;
}
