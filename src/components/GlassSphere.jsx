import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { clamp01, easeOutCubic } from "../utils/math";
import { CAM_Z } from "../utils/tech3d";

const ICON_BASE_PX = 64; // size the icon box in tech.css is designed for
const HOVER_GROWTH = 0.4; // 0.4 = bubble grows 40% on hover
const DIMMED = 0.25; // brightness of bubbles outside the selected category

const VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

// Cheap "glass": bright rim (fresnel) + small highlight. Much lighter than
// real transmission materials, so it is safe for an 8GB laptop.
const FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uHover;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    float fres = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.2);
    vec3 l = normalize(vec3(-0.45, 0.65, 0.6));
    float spec = pow(max(dot(reflect(-l, n), v), 0.0), 48.0);

    float alpha = (0.07 + fres * 0.65 + spec * 0.55 + uHover * (0.10 + fres * 0.25)) * uOpacity;
    vec3 col = mix(uColor, vec3(1.0), spec * 0.8 + fres * 0.15) * (0.55 + fres * 1.1 + uHover * 0.5);

    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;

export default function GlassSphere({
  orbit,
  index,
  layout,
  progress,
  clock,
  focus,
  reducedMotion,
  onHoverChange,
}) {
  const { tech, color, featured } = orbit;
  const Icon = tech.icon;

  const groupRef = useRef(null);
  const materialRef = useRef(null);
  const iconRef = useRef(null);
  const nameRef = useRef(null);
  const hover = useRef({ target: 0, value: 0 });
  const look = useRef({ dim: 1, boost: 0 }); // reacts to the category pills
  const [hovered, setHovered] = useState(false);

  const shaderArgs = useMemo(
    () => [
      {
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uHover: { value: 0 },
          uOpacity: { value: 0 },
        },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      },
    ],
    [color]
  );

  useEffect(
    () => () => {
      document.body.style.cursor = "";
    },
    []
  );

  const handleOver = (event) => {
    event.stopPropagation();
    if (hover.current.target === 1) return;
    hover.current.target = 1;
    document.body.style.cursor = "pointer";
    setHovered(true);
    onHoverChange(true);
  };

  const handleOut = () => {
    if (hover.current.target === 0) return;
    hover.current.target = 0;
    document.body.style.cursor = "";
    setHovered(false);
    onHoverChange(false);
  };

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const { pin } = progress.current;

    // Bubbles fly out of the galaxy one after another as you scroll
    const start = featured ? 0.02 : 0.08 + index * 0.012;
    const raw = reducedMotion ? 1 : (pin - start) / (featured ? 0.2 : 0.26);
    const local = easeOutCubic(clamp01(raw));

    const bob = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 0.9 + index * 1.7) * 0.12 * layout.fit;

    // Position: centre for the featured bubble, otherwise on a tilted ellipse.
    // The near side of the orbit is the lower side of the screen (pz > 0).
    let px = 0;
    let py = bob;
    let pz = 0;

    if (!featured) {
      const angle = orbit.angle0 + (reducedMotion ? 0 : clock.current.t * orbit.speed);
      const radius = layout.rings[orbit.ring] * layout.fit * (0.25 + 0.75 * local);
      const s = Math.sin(angle);
      px = Math.cos(angle) * radius;
      py = s * radius * layout.cosTilt + bob;
      pz = -s * radius * layout.sinTilt;
    }
    group.position.set(px, py, pz);

    // Smooth hover animation
    const h = hover.current;
    h.value = THREE.MathUtils.damp(h.value, h.target, 7, dt);

    // Category pills: dim the others, lift the matching ones
    const category = focus.current.category;
    const matched = category === null || category === tech.category;
    const lk = look.current;
    lk.dim = THREE.MathUtils.damp(lk.dim, matched ? 1 : DIMMED, 6, dt);
    lk.boost = THREE.MathUtils.damp(lk.boost, category !== null && matched ? 1 : 0, 6, dt);

    const baseRadius = featured ? layout.featuredRadius : layout.sphereRadius;
    const worldRadius =
      baseRadius * layout.fit * local * (1 + h.value * HOVER_GROWTH + lk.boost * 0.08);
    group.scale.setScalar(Math.max(worldRadius, 0.0001));

    // Things further from the camera are slightly dimmer
    const depthScale = CAM_Z / (state.camera.position.z - pz);
    const depthT = featured ? 1 : clamp01((depthScale - 0.8) / 0.5);
    const fade = local * (0.5 + 0.5 * depthT);

    const material = materialRef.current;
    if (material) {
      material.uniforms.uHover.value = Math.max(h.value, lk.boost * 0.7);
      material.uniforms.uOpacity.value =
        Math.min(1, fade + h.value * 0.4 * local) * lk.dim;
    }

    // The logo and the name follow the bubble on screen.
    // The name keeps a fixed pixel size so it stays readable.
    const pxPerUnit = state.size.height / state.viewport.height;
    const diameterPx = worldRadius * 2 * pxPerUnit * depthScale;

    const icon = iconRef.current;
    if (icon) {
      icon.style.transform = `scale(${(diameterPx / ICON_BASE_PX).toFixed(3)})`;
      icon.style.opacity = (Math.min(1, fade + h.value * local) * lk.dim).toFixed(3);
    }

    const name = nameRef.current;
    if (name) {
      name.style.transform = `translate(-50%, ${(diameterPx / 2 + 10).toFixed(1)}px)`;
      const nameAlpha = Math.min(1, local * (0.7 + 0.3 * depthT) + h.value * local);
      name.style.opacity = (nameAlpha * lk.dim).toFixed(3);
    }
  });

  return (
    <group ref={groupRef} scale={0.0001}>
      <mesh>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial ref={materialRef} args={shaderArgs} />
      </mesh>

      {/* Invisible, larger hit area: the bubble reacts when the cursor is near it */}
      <mesh scale={1.5} onPointerOver={handleOver} onPointerOut={handleOut}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <Html center pointerEvents="none" zIndexRange={[10, 0]}>
        <div
          className={`tech-label${hovered ? " is-hovered" : ""}${
            featured ? " tech-label--featured" : ""
          }`}
          style={{ "--brand": tech.brand }}
        >
          <div ref={iconRef} className="tech-label__icon">
            <Icon className="tech-label__svg" aria-hidden="true" />
          </div>
          <span ref={nameRef} className="tech-label__name">
            {tech.name}
          </span>
        </div>
      </Html>
    </group>
  );
}