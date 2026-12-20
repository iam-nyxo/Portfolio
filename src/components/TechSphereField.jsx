import { useCallback, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import GlassSphere from "./GlassSphere";
import { categories, technologies } from "../data/technologies";

const RING_SPEEDS = [0.13, -0.09, 0.065]; // radians per second; negative = other direction
const RING_PHASES = [0.5, 1.2, 0];

function buildOrbits() {
  const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));
  const rings = [[], [], []];

  technologies.forEach((tech) => {
    rings[categoryById[tech.category].ring].push(tech);
  });

  const orbits = [];
  rings.forEach((items, ring) => {
    items.forEach((tech, i) => {
      orbits.push({
        tech,
        ring,
        color: categoryById[tech.category].color,
        angle0: RING_PHASES[ring] + (i / items.length) * Math.PI * 2,
        speed: RING_SPEEDS[ring],
      });
    });
  });

  return orbits;
}

export default function TechSphereField({ progress, layout, reducedMotion }) {
  const orbits = useMemo(() => buildOrbits(), []);

  // Shared orbit clock. It slows down while any sphere is hovered.
  const clock = useRef({ t: 0, slow: 1, hovering: 0 });

  const handleHoverChange = useCallback((on) => {
    const c = clock.current;
    c.hovering = Math.max(0, c.hovering + (on ? 1 : -1));
  }, []);

  useFrame((_, delta) => {
    const c = clock.current;
    const dt = Math.min(delta, 0.05);
    c.slow = THREE.MathUtils.damp(c.slow, c.hovering > 0 ? 0.08 : 1, 3, dt);
    if (!reducedMotion) c.t += dt * c.slow;
  });

  return (
    <group>
      {orbits.map((orbit, index) => (
        <GlassSphere
          key={orbit.tech.name}
          orbit={orbit}
          index={index}
          layout={layout}
          progress={progress}
          clock={clock}
          reducedMotion={reducedMotion}
          onHoverChange={handleHoverChange}
        />
      ))}
    </group>
  );
}   