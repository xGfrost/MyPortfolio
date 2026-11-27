"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { previewFor, projects } from "@/lib/project-data";

const biography = [
  "Hello! My name is Muhammad Fadel Akbar, and I am a backend developer. I specialize in building and managing the behind-the-scenes systems, ensuring that servers, databases, and applications run smoothly and efficiently. With expertise in developing reliable backend solutions, I play a key role in creating strong foundations for high-performing web applications.",
  "I'm passionate about designing scalable, secure, and efficient system architectures, and I continuously learn new technologies to enhance my ability to solve backend development challenges. Outside of work, I enjoy exploring new tools and frameworks to stay at the forefront of technological advancements.",
];
const skills = ["HTML", "CSS", "JavaScript", "TailwindCSS", "Node.js", "React", "Next.js", "Typescript", "PHP", "Laravel", "MySQL", "Nest.js"];
const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/muhfadelakbar" },
  { label: "GitHub", href: "https://github.com/xGfrost" },
  { label: "Email", href: "mailto:fadelakbar528@gmail.com" },
  { label: "TikTok", href: "https://www.tiktok.com/@fadelakbar5?lang=id-ID" },
];
const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .08 }, transition: { duration: .65, ease: [.22, 1, .36, 1] as [number, number, number, number] } };

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return <div className="section-label mono"><span>{index} / {children}</span><span className="section-label-rule" /></div>;
}

export default function PortfolioSections() {
  const viewReveal = useReducedMotion() ? { initial: false as const } : reveal;
  return <>
    <section className="section projects-section" id="projects" aria-labelledby="projects-heading">
      <SectionLabel index="01">PROJECT ARCHIVE</SectionLabel>
      <motion.div {...viewReveal} className="section-intro"><h2 id="projects-heading">SELECTED<br/><em>WORK.</em></h2><p>Projects built across backend systems, connected platforms, and useful digital tools.</p></motion.div>
      <div className="project-list">{projects.map((project, index) => <motion.article className="project-row" key={project.title} {...viewReveal}>
        <a className="project-image" href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${project.title}`}><Image src={previewFor(project)} alt={`${project.title} project screenshot`} fill sizes="(max-width: 760px) 100vw, 50vw" quality={78}/><span className="project-image-action" aria-hidden="true">VIEW PROJECT ↗</span></a>
        <div className="project-copy"><div className="project-index mono"><span>{String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span><span>PROJECT</span></div><h3>{project.title}</h3><p>{project.description}</p><div className="project-tech mono">{project.tech.map(tech => <span key={tech}>{tech}</span>)}</div><a className="text-link mono" href={project.link} target="_blank" rel="noopener noreferrer">EXPLORE PROJECT <span aria-hidden="true">↗</span></a></div>
      </motion.article>)}</div>
    </section>
    <section className="section about-section" id="about" aria-labelledby="about-heading">
      <SectionLabel index="02">THE DEVELOPER</SectionLabel>
      <motion.div {...viewReveal} className="about-layout"><div className="about-title"><h2 id="about-heading">BEHIND<br/>THE <em>SYSTEMS.</em></h2><div className="about-portrait"><Image src="/images/Fadel.jpeg" alt="Muhammad Fadel Akbar" fill sizes="(max-width: 760px) 100vw, 30vw" quality={82}/></div></div><div className="about-copy"><span className="mono eyebrow">MUHAMMAD FADEL AKBAR / BACKEND DEVELOPER</span>{biography.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div></motion.div>
    </section>
    <section className="section skills-section" id="technologies" aria-labelledby="skills-heading"><SectionLabel index="03">TECHNICAL TOOLKIT</SectionLabel><motion.div {...viewReveal} className="section-intro"><h2 id="skills-heading">TOOLS OF<br/><em>THE TRADE.</em></h2><p>Technologies listed in the original portfolio.</p></motion.div><div className="skills-directory">{skills.map((skill, index) => <div className="skill-row" key={skill}><span className="mono">{String(index + 1).padStart(2, "0")}</span><h3>{skill}</h3><span aria-hidden="true">↗</span></div>)}</div></section>
    <section className="section contact-section" id="contact" aria-labelledby="contact-heading"><SectionLabel index="04">GET IN TOUCH</SectionLabel><motion.div {...viewReveal}><span className="mono eyebrow">LET&apos;S DRINK A COFFEE!</span><h2 id="contact-heading">LET&apos;S BUILD<br/>SOMETHING <em>RELIABLE.</em></h2><p>I&apos;m currently looking for new opportunities. If you have any questions or would like to work together, feel free to get in touch.</p><a className="contact-email" href="mailto:fadelakbar528@gmail.com">fadelakbar528@gmail.com <span aria-hidden="true">↗</span></a></motion.div></section>
    <footer className="site-footer" id="footer"><div className="footer-top"><div><a className="footer-wordmark" href="#home">FADEL<span className="accent">.</span></a><p>Muhammad Fadel Akbar<br/>Backend Developer · Baubau, Indonesia</p></div><div className="footer-socials mono">{socials.map(social => <a href={social.href} key={social.label} target={social.href.startsWith("mailto:") ? undefined : "_blank"} rel={social.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}>{social.label} ↗</a>)}</div></div><div className="footer-bottom mono"><div><span>© 2024 Muhammad Fadel Akbar -- Baubau, Indonesia</span><span>Original portfolio coded in Visual Studio Code by <a href="https://www.linkedin.com/in/muhfadelakbar" target="_blank" rel="noopener noreferrer">Muhammad Fadel Akbar.</a></span><span>Original portfolio built with <a href="https://nextjs.org/">Next.js</a>, <a href="https://tailwindcss.com">TailwindCSS</a>, <a href="https://ui.aceternity.com">Aceternity UI</a>, and <a href="https://ui.shadcn.com">Shadcn UI</a>. Deployed with <a href="https://vercel.com">Vercel</a>.</span><span>Original template by <a href="https://rivaldotandoko.vercel.app/">Rivaldo Tandoko</a>.</span></div><a className="back-top" href="#home">BACK TO TOP ↑</a></div></footer>
  </>;
}
