import { useSyncExternalStore } from "react";
import { Canvas } from "@react-three/fiber";
import GalaxyScene from "./GalaxyScene";
import { getStage, subscribeStage } from "../utils/stage";

// Same Canvas settings as before. It now pauses rendering while the
// Tech Stack scene owns the screen (the CSS fades it out at the same time).
export default function GalaxyCanvas() {
  const stage = useSyncExternalStore(subscribeStage, getStage, () => null);

  return (
    <Canvas
      className="galaxy-canvas"
      frameloop={stage ? "never" : "always"}
      camera={{ position: [0, 0, 10], fov: 50 }}
      gl={{ alpha: true, antialias: false }}
      dpr={[1, 1.5]}
    >
      <GalaxyScene />
    </Canvas>
  );
}