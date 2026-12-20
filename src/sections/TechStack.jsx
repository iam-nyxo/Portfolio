import { lazy, Suspense, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SectionHeading from "../components/SectionHeading";
import useReducedMotion from "../hooks/useReducedMotion";
import { categories, technologies } from "../data/technologies";
import { setStage } from "../utils/stage";
import { smoothstep } from "../utils/math";

gsap.registerPlugin(ScrollTrigger);

// Three.js + the scene are heavy, so they load only when the section is near.
const TechCanvas = lazy(() => import("../components/TechCanvas"));

export default function TechStack() {
  const reducedMotion = useReducedMotion();

  const trackRef = useRef(null);
  const headingRef = useRef(null);
  const footerRef = useRef(null);

  // Scroll progress shared with the 3D scene (a ref, so no React re-renders)
  //   enter: 0 -> 1 while the stage slides into view
  //   pin:   0 -> 1 while the stage is held on screen
  //   exit:  0 -> 1 while the stage scrolls away
  const progress = useRef({ enter: 0, pin: 0, exit: 0 });
  const [near, setNear] = useState(false);

  // Mount the WebGL canvas only within one screen of the section
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "100% 0px 100% 0px" }
    );
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  // Scroll-driven progress
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const state = progress.current;
    state.pin = reducedMotion ? 1 : 0;

    const update = () => {
      const { enter, pin, exit } = state;

      // Page galaxy fades out while this scene owns the screen
      setStage(enter > 0.5 && exit < 0.5 ? "tech" : null);

      const fadeOut = 1 - smoothstep(0.05, 0.45, exit);
      const visible = smoothstep(0.5, 0.95, enter) * fadeOut;

      if (headingRef.current) {
        headingRef.current.style.opacity = visible.toFixed(3);
        headingRef.current.style.transform = `translateY(${((1 - visible) * 24).toFixed(1)}px)`;
      }
      if (footerRef.current) {
        footerRef.current.style.opacity = (smoothstep(0.2, 0.55, pin) * fadeOut).toFixed(3);
      }
    };

    const watch = (key) => ({
      onUpdate: (self) => {
        state[key] = self.progress;
        update();
      },
      onRefresh: (self) => {
        state[key] = self.progress;
        update();
      },
    });

    const ctx = gsap.context(() => {
      ScrollTrigger.create({ trigger: track, start: "top bottom", end: "top top", ...watch("enter") });

      if (!reducedMotion) {
        ScrollTrigger.create({ trigger: track, start: "top top", end: "bottom bottom", ...watch("pin") });
      }

      ScrollTrigger.create({ trigger: track, start: "bottom bottom", end: "bottom top", ...watch("exit") });
    }, track);

    return () => {
      ctx.revert();
      setStage(null);
    };
  }, [reducedMotion]);

  return (
    <section
      id="tech-stack"
      className={`tech${reducedMotion ? " tech--static" : ""}`}
      aria-labelledby="tech-title"
    >
      <div ref={trackRef} className="tech__track">
        <div className="tech__stage">
          <div className="tech__canvas" aria-hidden="true">
            {near && (
              <Suspense fallback={null}>
                <TechCanvas progress={progress} reducedMotion={reducedMotion} />
              </Suspense>
            )}
          </div>

          <div className="tech__overlay">
            <div ref={headingRef} className="tech__heading">
              <SectionHeading
                id="tech-title"
                index="02"
                label="Tech Stack"
                title="Tools of Creation."
                description="Technologies I have been learning and building with."
              />
            </div>

            <div ref={footerRef} className="tech__footer">
              <p className="tech__hint">
                <span className="tech__hint-pointer">Move your cursor close to a sphere</span>
                <span className="tech__hint-touch">Touch a sphere</span>
              </p>
              <ul className="tech__legend" aria-hidden="true">
                {categories.map((category) => (
                  <li key={category.id}>
                    <i style={{ "--dot": category.color }} />
                    {category.label}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* The 3D scene is decorative; screen readers get this list instead */}
      <ul className="sr-only">
        {categories.map((category) => (
          <li key={category.id}>
            {category.label}:{" "}
            {technologies
              .filter((tech) => tech.category === category.id)
              .map((tech) => tech.name)
              .join(", ")}
          </li>
        ))}
      </ul>
    </section>
  );
}