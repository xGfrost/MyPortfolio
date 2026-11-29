"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AnimatedHeading, cinematicEase, MotionReveal, SectionLabel } from "@/components/motion/animated-heading";
import { kineticPhrases, motionDuration } from "@/components/motion/motion-config";
import ScrollReadingText from "@/components/motion/scroll-reading-text";
import Avatar from "./avatar";
import ProjectShowcase from "./project-showcase";
import TechnologyMatrix from "./technology-matrix";
import InteractivePortrait from "./interactive-portrait";

const biography = [
  "Hello! My name is Muhammad Fadel Akbar, and I am a backend developer. I specialize in building and managing the behind-the-scenes systems, ensuring that servers, databases, and applications run smoothly and efficiently. With expertise in developing reliable backend solutions, I play a key role in creating strong foundations for high-performing web applications.",
  "I'm passionate about designing scalable, secure, and efficient system architectures, and I continuously learn new technologies to enhance my ability to solve backend development challenges. Outside of work, I enjoy exploring new tools and frameworks to stay at the forefront of technological advancements.",
];
const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/muh-fadel-akbar" },
  { label: "GitHub", href: "https://github.com/xGfrost" },
  { label: "Email", href: "mailto:fadelakbar528@gmail.com" },
  { label: "TikTok", href: "https://www.tiktok.com/@fadelakbar5?lang=id-ID" },
];

export default function PortfolioSections() {
  const reduced = useReducedMotion();
  const [copyStatus, setCopyStatus] = useState("");
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText("fadelakbar528@gmail.com"); setCopyStatus("EMAIL COPIED"); }
    catch { setCopyStatus("COPY UNAVAILABLE · USE THE EMAIL LINK"); }
  };
  return <>
    <ProjectShowcase />
    <section className="section about-section" id="about" aria-labelledby="about-heading">
      <SectionLabel index="02">THE DEVELOPER</SectionLabel>
      <div className="about-layout">
        <div className="about-title">
          <AnimatedHeading id="about-heading" lines={["BEHIND", "THE SYSTEMS."]} variant="opposite" rotatingPhrases={kineticPhrases.about} rotation="focus" />
          <InteractivePortrait />
        </div>
        <div className="about-copy"><span className="mono eyebrow">MUHAMMAD FADEL AKBAR / BACKEND DEVELOPER</span>{biography.map(paragraph => <ScrollReadingText key={paragraph} text={paragraph} />)}</div>
      </div>
    </section>
    <TechnologyMatrix />
    <section className="section contact-section" id="contact" aria-labelledby="contact-heading">
      <SectionLabel index="04">GET IN TOUCH</SectionLabel>
      <div className="contact-composition">
        <span className="mono eyebrow">LET&apos;S DRINK A COFFEE!</span>
        <AnimatedHeading id="contact-heading" lines={["LET'S BUILD", "SOMETHING", "RELIABLE."]} variant="cascade" rotatingPhrases={kineticPhrases.contact} />
        <div className="contact-details">
          <MotionReveal><p>I&apos;m currently looking for new opportunities. If you have any questions or would like to work together, feel free to get in touch.</p></MotionReveal>
          <motion.a className="contact-email" href="mailto:fadelakbar528@gmail.com" initial={false} whileInView={reduced ? undefined : { "--email-entrance": [0, 1], opacity: [.8, 1] }} viewport={{ once: true }} transition={{ duration: .75, ease: cinematicEase }}>fadelakbar528@gmail.com <span aria-hidden="true">↗</span></motion.a>
          <MotionReveal className="email-copy"><button type="button" className="text-button mono" onClick={copyEmail}>COPY EMAIL <span aria-hidden="true">+</span></button><span className="mono copy-feedback" role="status"><motion.span key={copyStatus} initial={false} animate={reduced ? undefined : { opacity: [.4, 1], y: [4, 0] }} transition={{ duration: motionDuration.interaction, ease: cinematicEase }}>{copyStatus}</motion.span></span></MotionReveal>
        </div>
      </div>
    </section>
    <footer className="site-footer" id="footer">
      <motion.span className="footer-closing-rule" aria-hidden="true" initial={false} whileInView={reduced ? undefined : { scaleX: [.15, 1] }} viewport={{ once: true }} transition={{ duration: .8, ease: cinematicEase }} />
      <MotionReveal className="footer-top">
        <div className="footer-identity"><a href="#home" aria-label="Muhammad Fadel Akbar, back to top"><Avatar large /></a><div><a className="footer-name" href="#home">Muhammad<br/>Fadel Akbar<span className="accent">.</span></a><p>Backend Developer<br/>Baubau, Indonesia</p></div></div>
        <div className="footer-socials mono">{socials.map(social => <a href={social.href} key={social.label} target={social.href.startsWith("mailto:") ? undefined : "_blank"} rel={social.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}>{social.label} <span aria-hidden="true">↗</span></a>)}</div>
      </MotionReveal>
      <div className="footer-bottom mono"><div>
        <span>© 2024 Muhammad Fadel Akbar -- Baubau, Indonesia</span>
        <span>Original portfolio coded in Visual Studio Code by <a href="https://www.linkedin.com/in/muh-fadel-akbar" target="_blank" rel="noopener noreferrer">Muhammad Fadel Akbar.</a></span>
        <span>Original portfolio built with <a href="https://nextjs.org/">Next.js</a>, <a href="https://tailwindcss.com">TailwindCSS</a>, <a href="https://ui.aceternity.com">Aceternity UI</a>, and <a href="https://ui.shadcn.com">Shadcn UI</a>. Deployed with <a href="https://vercel.com">Vercel</a>.</span>
      </div><a className="back-top" href="#home">BACK TO TOP <span aria-hidden="true">↑</span></a></div>
    </footer>
  </>;
}
