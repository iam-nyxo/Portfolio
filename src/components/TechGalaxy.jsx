import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { easeOutCubic, smoothstep } from "../utils/math";

const ARMS = 4;
const POINT_SIZE = 0.07;

// Builds a galaxy with radius 1; the group scale sets its real size.
function buildGalaxy(count) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const inner = new THREE.Color("#7fdcff");
  const outer = new THREE.Color("#8b5cf6");
  const mixed = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const radius = Math.pow(Math.random(), 1.6); // dense in the middle
    const branch = ((i % ARMS) / ARMS) * Math.PI * 2;
    const angle = branch + radius * 4.4;
    const spread = 0.04 + radius * 0.22;
    const offset = () =>
      Math.pow(Math.random(), 2.5) * (Math.random() < 0.5 ? -1 : 1) * spread;

    positions[i * 3] = Math.cos(angle) * radius + offset();
    positions[i * 3 + 1] = offset() * 0.4;
    positions[i * 3 + 2] = Math.sin(angle) * radius + offset();

    mixed.copy(inner).lerp(outer, radius);
    colors[i * 3] = mixed.r;
    colors[i * 3 + 1] = mixed.g;
    colors[i * 3 + 2] = mixed.b;
  }

  return { positions, colors };
}

// The galaxy at the centre of the Tech Stack scene.
// It grows in from far away as the scroll progresses.
export default function TechGalaxy({ progress, layout, dotTexture, reducedMotion, mobile }) {
  const galaxy = useMemo(() => buildGalaxy(mobile ? 2600 : 5500), [mobile]);

  const tiltRef = useRef(null);
  const spinRef = useRef(null);
  const materialRef = useRef(null);
  const glowRef = useRef(null);

  useFrame((_, delta) => {
    const { enter, pin } = progress.current;

    const arrive = reducedMotion
      ? 1
      : smoothstep(0.35, 1, enter) * 0.35 + smoothstep(0, 0.35, pin) * 0.65;
    const e = easeOutCubic(arrive);

    const radius = layout.galaxyRadius * layout.fit;

    tiltRef.current.scale.setScalar(radius * (0.06 + 0.94 * e));
    materialRef.current.size = POINT_SIZE * (0.45 + 0.55 * e);
    materialRef.current.opacity = 0.95 * e;

    glowRef.current.scale.setScalar(radius * 2.6 * (0.2 + 0.8 * e));
    glowRef.current.material.opacity = 0.5 * e;

    if (!reducedMotion) {
      spinRef.current.rotation.y += Math.min(delta, 0.05) * 0.1;
    }
  });

  return (
    <group>
      <sprite ref={glowRef} scale={[0.01, 0.01, 1]}>
        <spriteMaterial
          map={dotTexture}
          color="#4aa8ff"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {/* Tilted to match the plane the technology rings orbit in */}
      <group ref={tiltRef} rotation={[layout.tilt - Math.PI / 2, 0, 0]} scale={0.0001}>
        <group ref={spinRef}>
          <points frustumCulled={false}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[galaxy.positions, 3]} />
              <bufferAttribute attach="attributes-color" args={[galaxy.colors, 3]} />
            </bufferGeometry>
            <pointsMaterial
              ref={materialRef}
              map={dotTexture}
              size={POINT_SIZE}
              sizeAttenuation
              vertexColors
              transparent
              opacity={0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </group>
      </group>
    </group>
  );
}