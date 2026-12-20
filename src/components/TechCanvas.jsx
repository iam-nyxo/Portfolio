import { Canvas } from "@react-three/fiber";
import TechScene from "./TechScene";

// Loaded lazily by the Tech Stack section, and only while the section is near the viewport.
export default function TechCanvas({ progress, reducedMotion }) {
  const mobile = window.innerWidth < 768;

  return (
    <Canvas
      camera={{ position: [0, 0, 12], fov: 50, near: 0.1, far: 120 }}
      dpr={mobile ? [1, 1.25] : [1, 1.5]}
      gl={{ alpha: true, antialias: !mobile }}
    >
      <TechScene progress={progress} reducedMotion={reducedMotion} mobile={mobile} />
    </Canvas>
  );
}