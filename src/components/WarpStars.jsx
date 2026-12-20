import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { smoothstep } from "../utils/math";

const FAR = -80;
const NEAR = 10;
const PALETTE = ["#bcd7ff", "#7fdcff", "#c4b5fd", "#ffffff"];

function placeStar(heads, i, anywhere) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 1.4 + Math.pow(Math.random(), 0.75) * 22;
  heads[i * 3] = Math.cos(angle) * radius;
  heads[i * 3 + 1] = Math.sin(angle) * radius;
  heads[i * 3 + 2] = anywhere
    ? FAR + Math.random() * (NEAR - FAR)
    : FAR + Math.random() * 8;
}

function buildStars(count) {
  const heads = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  const streakPositions = new Float32Array(count * 6);
  const streakColors = new Float32Array(count * 6);
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    placeStar(heads, i, true);
    speeds[i] = 0.6 + Math.random() * 0.9;

    // Vertex 0 = tail (black = invisible with additive blending), vertex 1 = head
    color.set(PALETTE[i % PALETTE.length]);
    streakColors[i * 6 + 3] = color.r;
    streakColors[i * 6 + 4] = color.g;
    streakColors[i * 6 + 5] = color.b;
  }

  return { heads, speeds, streakPositions, streakColors };
}

// Stars that drift toward the camera. While the section is being entered
// they stretch into long streaks (a "warp" fly-through).
export default function WarpStars({ progress, reducedMotion, mobile, dotTexture }) {
  const stars = useMemo(() => buildStars(mobile ? 450 : 1000), [mobile]);

  const pointsAttr = useRef(null);
  const streakAttr = useRef(null);
  const linesRef = useRef(null);
  const lineMaterial = useRef(null);
  const pointMaterial = useRef(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;

    const dt = Math.min(delta, 0.05);
    const { enter, pin } = progress.current;

    let warp = smoothstep(0.05, 0.9, enter);
    warp *= 1 - smoothstep(0.04, 0.5, pin);

    const speed = 2.2 + warp * 60;
    const length = 0.4 + warp * 7;

    const heads = pointsAttr.current.array;
    const streaks = streakAttr.current.array;
    const { speeds } = stars;
    const showStreaks = warp > 0.02;

    for (let i = 0; i < speeds.length; i++) {
      const h = i * 3;
      let z = heads[h + 2] + speed * speeds[i] * dt;

      if (z > NEAR) {
        placeStar(heads, i, false);
        z = heads[h + 2];
      } else {
        heads[h + 2] = z;
      }

      if (showStreaks) {
        const l = i * 6;
        const x = heads[h];
        const y = heads[h + 1];
        streaks[l] = x;
        streaks[l + 1] = y;
        streaks[l + 2] = z - length * speeds[i];
        streaks[l + 3] = x;
        streaks[l + 4] = y;
        streaks[l + 5] = z;
      }
    }

    pointsAttr.current.needsUpdate = true;
    linesRef.current.visible = showStreaks;

    if (showStreaks) {
      streakAttr.current.needsUpdate = true;
      lineMaterial.current.opacity = 0.35 + warp * 0.65;
    }

    pointMaterial.current.opacity = 0.85 - warp * 0.5;
  });

  return (
    <>
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            ref={pointsAttr}
            attach="attributes-position"
            args={[stars.heads, 3]}
            usage={THREE.DynamicDrawUsage}
          />
        </bufferGeometry>
        <pointsMaterial
          ref={pointMaterial}
          map={dotTexture}
          color="#cfe0ff"
          size={0.14}
          sizeAttenuation
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <lineSegments ref={linesRef} frustumCulled={false} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            ref={streakAttr}
            attach="attributes-position"
            args={[stars.streakPositions, 3]}
            usage={THREE.DynamicDrawUsage}
          />
          <bufferAttribute attach="attributes-color" args={[stars.streakColors, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          ref={lineMaterial}
          vertexColors
          transparent
          opacity={0.9}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </>
  );
}