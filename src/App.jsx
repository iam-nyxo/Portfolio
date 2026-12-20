import { lazy, Suspense } from "react";
import Navbar from "./components/Navbar";
import ScrollProgress from "./components/ScrollProgress";
import SmoothScroll from "./components/SmoothScroll";
import Hero from "./sections/Hero";
import About from "./sections/About";
import TechStack from "./sections/TechStack";
import Projects from "./sections/Projects";
import Education from "./sections/Education";
import Experience from "./sections/Experience";
import Certifications from "./sections/Certifications";
import Contact from "./sections/Contact";

// Three.js is large, so the galaxy loads after the first paint.
const GalaxyCanvas = lazy(() => import("./components/GalaxyCanvas"));

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <SmoothScroll />
      <ScrollProgress />

      <Suspense fallback={null}>
        <GalaxyCanvas />
      </Suspense>

      <Navbar />

      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <TechStack />
        <Projects />
        <Education />
        <Experience />
        <Certifications />
        <Contact />
      </main>
    </>
  );
}