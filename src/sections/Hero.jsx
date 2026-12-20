import ParticleName from "../components/ParticleName";
import { profile } from "../data/portfolio";
import { handleAnchorClick } from "../utils/scroll";

// Milestone 01 shell. The full hero and intro are built in Milestone 02.
export default function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <ParticleName />

      <div className="hero__content">
        <p className="hero__eyebrow">{profile.title}</p>
        <h1 id="hero-title" className="sr-only">
          {profile.name}
        </h1>
        <p className="hero__description">{profile.tagline}</p>

        <div className="hero__actions">
          <a className="btn btn--primary" href="#about" onClick={handleAnchorClick}>
            Explore My Universe
          </a>
          <a className="btn btn--ghost" href="#projects" onClick={handleAnchorClick}>
            View My Projects
          </a>
          <a className="btn btn--ghost" href="#contact" onClick={handleAnchorClick}>
            Contact Me
          </a>
        </div>
      </div>
    </section>
  );
}