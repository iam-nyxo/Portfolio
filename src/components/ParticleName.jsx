import { useEffect, useRef } from "react";
import { profile } from "../data/portfolio";
import useReducedMotion from "../hooks/useReducedMotion";

const random = (min, max) => Math.random() * (max - min) + min;

// Your original particle-name effect, extracted from App.jsx.
// Same look; now it sizes itself to its container, pauses when off-screen,
// stops once the particles have settled, and respects reduced motion.
export default function ParticleName() {
  const canvasRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    let width = 0;
    let height = 0;
    let particles = [];
    let stars = [];
    let frameId = 0;
    let resizeTimer = 0;

    function createParticles() {
      const offscreen = document.createElement("canvas");
      const offCtx = offscreen.getContext("2d", { willReadFrequently: true });

      offscreen.width = width;
      offscreen.height = height;

      offCtx.fillStyle = "#ffffff";
      offCtx.font = `bold ${Math.min(width * 0.085, 92)}px Arial`;
      offCtx.textAlign = "center";
      offCtx.textBaseline = "middle";
      offCtx.fillText(profile.name, width / 2, height / 2);

      const { data } = offCtx.getImageData(0, 0, width, height);

      particles = [];

      const step = width < 600 ? 6 : width < 1024 ? 4 : 3;
      const maxParticles = width < 600 ? 900 : width < 1024 ? 1700 : 2600;

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const index = (y * width + x) * 4;

          if (data[index + 3] > 128) {
            if (particles.length >= maxParticles) break;

            particles.push({
              x: reducedMotion ? x : random(0, width),
              y: reducedMotion ? y : random(0, height),
              targetX: x,
              targetY: y,
              size: random(0.8, 1.8),
              speed: random(0.09, 0.16),
              alpha: random(0.5, 1),
            });
          }
        }
      }
    }

    function createStars() {
      stars = [];
      for (let i = 0; i < 160; i++) {
        stars.push({
          x: random(0, width),
          y: random(0, height),
          size: random(0.4, 1.5),
          alpha: random(0.2, 0.8),
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (const star of stars) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(180, 205, 255, ${star.alpha})`;
        ctx.fill();
      }

      for (const p of particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(190, 215, 255, ${p.alpha})`;
        ctx.fill();
      }
    }

    // Moves particles toward their targets. Returns true while still moving.
    function step() {
      let moving = false;

      for (const p of particles) {
        const dx = p.targetX - p.x;
        const dy = p.targetY - p.y;

        if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
          p.x += dx * p.speed;
          p.y += dy * p.speed;
          moving = true;
        } else {
          p.x = p.targetX;
          p.y = p.targetY;
        }
      }

      return moving;
    }

    function animate() {
      const moving = step();
      draw();
      frameId = moving ? requestAnimationFrame(animate) : 0;
    }

    function start() {
      if (reducedMotion || frameId) return;
      frameId = requestAnimationFrame(animate);
    }

    function stop() {
      cancelAnimationFrame(frameId);
      frameId = 0;
    }

    function resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;

      width = w;
      height = h;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      createParticles();
      createStars();

      stop();
      if (reducedMotion) {
        draw();
      } else {
        start();
      }
    }

    resize();

    const resizeObserver = new ResizeObserver(() => {
      if (canvas.clientWidth === width && canvas.clientHeight === height) return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });
    resizeObserver.observe(canvas);

    // Pause the loop while the hero is scrolled out of view
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        start();
      } else {
        stop();
      }
    });
    visibilityObserver.observe(canvas);

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />;
}