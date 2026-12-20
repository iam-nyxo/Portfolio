import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import useReducedMotion from "../hooks/useReducedMotion";

// ---- Tweak these to change the look ----
const ARMS = 4; // number of spiral arms
const RADIUS = 3.8; // galaxy size
const SPIN = 1.2; // how tightly the arms wind
const RANDOMNESS = 0.28; // how scattered the stars are
const COUNT_DESKTOP = 8000;
const COUNT_MOBILE = 3500;

const INNER_COLOR = "#7fdcff";
const OUTER_COLOR = "#8b5cf6";

// How far a star is pushed off its arm (most stars stay close)
function jitter(radius) {
  const sign = Math.random() < 0.5 ? 1 : -1;
  return Math.pow(Math.random(), 3) * sign * RANDOMNESS * (0.5 + radius);
}

function buildGalaxy(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const inner = new THREE.Color(INNER_COLOR);
  const outer = new THREE.Color(OUTER_COLOR);
  const mixed = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;

    // Dense in the middle, sparse at the edges
    const radius = Math.pow(Math.random(), 1.8) * RADIUS;
    const branchAngle = ((i % ARMS) / ARMS) * Math.PI * 2;
    const angle = branchAngle + radius * SPIN;

    positions[i3] = Math.cos(angle) * radius + jitter(radius);
    positions[i3 + 1] = jitter(radius) * 0.35; // thin disc
    positions[i3 + 2] = Math.sin(angle) * radius + jitter(radius);

    mixed.copy(inner).lerp(outer, Math.min(radius / RADIUS, 1));
    colors[i3] = mixed.r;
    colors[i3 + 1] = mixed.g;
    colors[i3 + 2] = mixed.b;
  }

  return { positions, colors };
}

// Small soft round dot (default points are squares)
function createSpriteTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;

  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.25, "rgba(255,255,255,0.6)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);

  return new THREE.CanvasTexture(canvas);
}

export default function GalaxyScene() {
  const spinRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const viewport = useThree((state) => state.viewport);

  const galaxy = useMemo(
    () => buildGalaxy(window.innerWidth < 768 ? COUNT_MOBILE : COUNT_DESKTOP),
    []
  );

  const texture = useMemo(() => createSpriteTexture(), []);
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, delta) => {
    if (spinRef.current && !reducedMotion) {
      spinRef.current.rotation.y += delta * 0.06;
    }
  });

  // Desktop: upper right, away from the name. Phone: above the name, smaller.
  const landscape = viewport.width > viewport.height;
  const position = landscape
    ? [viewport.width * 0.28, viewport.height * 0.18, 0]
    : [0, viewport.height * 0.27, 0];
  const scale = landscape ? 1 : Math.max(0.55, viewport.width / 9);

  return (
    <group position={position} scale={scale} rotation={[0.75, 0, -0.35]}>
      {/* Soft glow in the core */}
      <sprite scale={[2.4, 2.4, 1]}>
        <spriteMaterial
          map={texture}
          color="#4aa8ff"
          transparent
          opacity={0.45}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      <group ref={spinRef}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[galaxy.positions, 3]} />
            <bufferAttribute attach="attributes-color" args={[galaxy.colors, 3]} />
          </bufferGeometry>
          <pointsMaterial
            map={texture}
            size={0.055}
            sizeAttenuation
            vertexColors
            transparent
            opacity={0.9}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>
    </group>
  );
}