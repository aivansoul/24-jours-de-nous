import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import type { ParticleMode, Point } from "../types";

interface MagicParticlesProps {
  mode?: ParticleMode;
  origin?: Point;
  className?: string;
  active?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  rotation: number;
  spin: number;
  twinkle: number;
  sparkle: boolean;
}

const palette = ["#F7E3B6", "#F2D49A", "#DDB56B", "#FFF5D7"];

function particleCount(mode: ParticleMode, lowPower: boolean) {
  const counts: Record<ParticleMode, number> = {
    ambient: lowPower ? 14 : 28,
    button: lowPower ? 10 : 20,
    reveal: lowPower ? 38 : 76,
    drawer: lowPower ? 20 : 38,
    celebration: lowPower ? 45 : 92,
  };
  return counts[mode];
}

function createParticle(
  mode: ParticleMode,
  width: number,
  height: number,
  origin?: Point,
): Particle {
  const center = origin ?? { x: width / 2, y: height * 0.6 };
  const angle = Math.random() * Math.PI * 2;
  const power =
    mode === "celebration" ? 2.8 + Math.random() * 4 : 0.5 + Math.random() * 2.2;
  const ambient = mode === "ambient";

  return {
    x: ambient ? Math.random() * width : center.x + (Math.random() - 0.5) * 22,
    y: ambient ? Math.random() * height : center.y + (Math.random() - 0.5) * 16,
    vx: ambient ? (Math.random() - 0.5) * 0.16 : Math.cos(angle) * power,
    vy: ambient
      ? -0.08 - Math.random() * 0.22
      : Math.sin(angle) * power - (mode === "drawer" ? 1.7 : 0.5),
    size: 0.7 + Math.random() * (mode === "celebration" ? 2.2 : 1.45),
    alpha: 0.25 + Math.random() * 0.7,
    life: ambient ? Math.random() * 240 : 0,
    maxLife: ambient ? 220 + Math.random() * 260 : 54 + Math.random() * 80,
    gravity: ambient ? -0.0004 : 0.012 + Math.random() * 0.018,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.045,
    twinkle: 0.025 + Math.random() * 0.075,
    sparkle: Math.random() > 0.62,
  };
}

export function MagicParticles({
  mode = "ambient",
  origin,
  className = "",
  active = true,
}: MagicParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();
  const originX = origin?.x;
  const originY = origin?.y;

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let paused = document.hidden;
    const particleOrigin =
      originX === undefined || originY === undefined
        ? undefined
        : { x: originX, y: originY };
    const lowPower = width < 430 || (navigator.hardwareConcurrency ?? 8) <= 4;
    let particles: Particle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const reset = (particle: Particle) =>
      Object.assign(particle, createParticle(mode, width, height, particleOrigin));

    const draw = () => {
      if (paused) {
        frame = window.requestAnimationFrame(draw);
        return;
      }
      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = "screen";

      particles.forEach((particle) => {
        particle.life += 1;
        particle.vy += particle.gravity;
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.rotation += particle.spin;

        const progress = particle.life / particle.maxLife;
        const fade = mode === "ambient" ? 1 : Math.sin(Math.min(1, progress) * Math.PI);
        const flicker = 0.72 + Math.sin(particle.life * particle.twinkle) * 0.28;
        const opacity = Math.max(0, particle.alpha * fade * flicker);
        const color = palette[Math.floor(particle.x + particle.y) % palette.length];

        context.save();
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.globalAlpha = opacity;
        context.fillStyle = color;
        context.strokeStyle = color;
        context.shadowBlur = particle.size * 5;
        context.shadowColor = "#F2D49A";

        if (particle.sparkle) {
          const ray = particle.size * 2.8;
          context.lineWidth = Math.max(0.35, particle.size * 0.28);
          context.beginPath();
          context.moveTo(-ray, 0);
          context.lineTo(ray, 0);
          context.moveTo(0, -ray);
          context.lineTo(0, ray);
          context.stroke();
        } else {
          context.beginPath();
          context.arc(0, 0, particle.size, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();

        if (
          mode === "ambient" &&
          (particle.life > particle.maxLife || particle.y < -12 || particle.x < -12 || particle.x > width + 12)
        ) {
          reset(particle);
          particle.y = height + Math.random() * 40;
          particle.life = 0;
        }
      });

      if (mode !== "ambient") {
        particles = particles.filter((particle) => particle.life < particle.maxLife);
      }
      if (mode === "ambient" || particles.length > 0) {
        frame = window.requestAnimationFrame(draw);
      } else {
        context.clearRect(0, 0, width, height);
      }
    };

    const onVisibilityChange = () => {
      paused = document.hidden;
    };

    resize();
    particles = Array.from({ length: particleCount(mode, lowPower) }, () =>
      createParticle(mode, width, height, particleOrigin),
    );
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    frame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [active, mode, originX, originY, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className={`magic-particles ${className}`}
      aria-hidden="true"
    />
  );
}
