import * as THREE from "three";

// Soft round dot used for stars and glows (default points are squares).
export function createSoftDotTexture() {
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

// All sizes are in world units. The camera sits at z = 12 (fov 50).
// Edit the numbers here to change ring sizes, sphere size and galaxy size.
export function getTechLayout(viewport) {
  const portrait = viewport.width / viewport.height < 1;

  if (portrait) {
    const tilt = 0.35;
    return {
      portrait,
      fit: Math.min(1.7, Math.max(0.8, viewport.width / 5.2)),
      rings: [1.2, 1.75, 2.2],
      tilt,
      cosTilt: Math.cos(tilt),
      sinTilt: Math.sin(tilt),
      sphereRadius: 0.4,
      galaxyRadius: 0.95,
    };
  }

  const tilt = 1.0;
  return {
    portrait,
    fit: Math.min(1, viewport.width / 12.6),
    rings: [2.6, 3.9, 5.1],
    tilt,
    cosTilt: Math.cos(tilt),
    sinTilt: Math.sin(tilt),
    sphereRadius: 0.6,
    galaxyRadius: 2.0,
  };
}