import Header from "@/components/portfolio/header";
import CinematicHero from "@/components/portfolio/cinematic-hero";
import PortfolioSections from "@/components/portfolio/portfolio-sections";

export default function Home() {
  return <main id="home"><a className="skip-link" href="#projects">Skip to projects</a><Header /><CinematicHero /><PortfolioSections /></main>;
}
