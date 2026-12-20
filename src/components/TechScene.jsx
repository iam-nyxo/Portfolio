import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import WarpStars from "./WarpStars";
import TechGalaxy from "./TechGalaxy";
import TechSphereField from "./TechSphereField";
import { createSoftDotTexture, getTechLayout } from "../utils/tech3d";

export default function TechScene({ progress, reducedMotion, mobile }) {
  const viewport = useThree((state) => state.viewport);
  const layout = useMemo(() => getTechLayout(viewport), [viewport]);

  const dotTexture = useMemo(() => createSoftDotTexture(), []);
  useEffect(() => () => dotTexture.dispose(), [dotTexture]);

  // The camera drifts slightly with the mouse, so everything feels alive
  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const camera = state.camera;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, state.pointer.x * 0.9, 2.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, state.pointer.y * 0.55, 2.5, dt);
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <WarpStars
        progress={progress}
        reducedMotion={reducedMotion}
        mobile={mobile}
        dotTexture={dotTexture}
      />
      <TechGalaxy
        progress={progress}
        layout={layout}
        dotTexture={dotTexture}
        reducedMotion={reducedMotion}
        mobile={mobile}
      />
      <TechSphereField progress={progress} layout={layout} reducedMotion={reducedMotion} />
    </>
  );
}