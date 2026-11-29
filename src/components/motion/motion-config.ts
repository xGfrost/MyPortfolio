export const motionEase = {
  cinematic: [.22, 1, .36, 1],
  smooth: [.4, 0, .2, 1],
  enter: [.16, 1, .3, 1],
  exit: [.4, 0, 1, 1],
} as const;

export const motionDuration = {
  instant: .12,
  fast: .18,
  interaction: .28,
  standard: .45,
  reveal: .8,
  cinematic: 1.05,
} as const;

export const projectSpring = { stiffness: 180, damping: 32, mass: .35 };
export const rotatingTextConfig = { interval: 3200, transitionDuration: .65, initialDelay: 1000, stagger: .035 };
export const kineticPhrases = {
  about: ["THE SYSTEMS.", "THE CODE.", "THE LOGIC.", "THE PROCESS."],
  projects: ["WORK.", "PROJECTS.", "SOLUTIONS.", "SYSTEMS."],
  technologies: ["THE TRADE.", "THE STACK.", "THE CRAFT.", "THE SYSTEM."],
  contact: ["RELIABLE.", "SCALABLE.", "SECURE.", "MEANINGFUL."],
} as const;
export const readingColor = { muted: "#9299a3", foreground: "#e8e8e8", accent: "#b9d9ff" };
