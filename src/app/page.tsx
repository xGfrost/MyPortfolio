import Header from "@/components/portfolio/header";
import CinematicHero from "@/components/portfolio/cinematic-hero";
import PortfolioSections from "@/components/portfolio/portfolio-sections";
import AmbientBackground from "@/components/portfolio/ambient-background";
import { MotionPreferencesProvider } from "@/components/motion/motion-preferences";

export default function Home() {
  return <MotionPreferencesProvider><main id="home"><noscript><style>{`.hero-track{height:100svh!important}.ribbon-canvas{display:none}.hero-line{transform:none!important;font-size:7vw!important}.hero-line-one{top:40%}.hero-line-two{top:52%}.hero-caption{top:68%;transform:translate(-50%,-50%)}.hero-identity{top:160px}.desktop-headline{margin:0!important}.motion-pause{display:none}.portrait-marquee-track{animation:none}`}</style></noscript><AmbientBackground /><a className="skip-link" href="#projects">Skip to projects</a><Header /><CinematicHero /><PortfolioSections /></main></MotionPreferencesProvider>;
}
