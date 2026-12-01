import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { assetUrl } from "../lib/assets";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { GoldenButton } from "./GoldenButton";
import { GoldenHeart } from "./GoldenHeart";
import { MagicParticles } from "./MagicParticles";
import { SoundToggle } from "./SoundToggle";

interface WelcomeHeroProps {
  onOpen: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  returning?: boolean;
}

export function WelcomeHero({
  onOpen,
  soundEnabled,
  onToggleSound,
  returning = false,
}: WelcomeHeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });
      timeline
        .fromTo(".welcome-hero__image", { scale: 1.075, opacity: 0 }, { scale: 1.02, opacity: 1, duration: 1.35 })
        .fromTo(".welcome-hero__emblem", { y: -14, opacity: 0, scale: 0.84 }, { y: 0, opacity: 1, scale: 1, duration: 0.55 }, 0.38)
        .fromTo(".welcome-hero__eyebrow", { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, 0.58)
        .fromTo(".welcome-hero__title", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.62 }, 0.7)
        .fromTo(".welcome-hero__subtitle", { y: 13, opacity: 0 }, { y: 0, opacity: 1, duration: 0.52 }, 1.02)
        .fromTo(".welcome-hero__cta", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, 1.28);
    }, rootRef);
    return () => context.revert();
  }, [reducedMotion]);

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const x = (event.clientX / window.innerWidth - 0.5) * 5;
    const y = (event.clientY / window.innerHeight - 0.5) * 3;
    rootRef.current?.style.setProperty("--scene-x", `${x}px`);
    rootRef.current?.style.setProperty("--scene-y", `${y}px`);
  };

  return (
    <section
      ref={rootRef}
      className="welcome-hero"
      aria-labelledby="welcome-title"
      onPointerMove={onPointerMove}
    >
      <picture className="welcome-hero__picture">
        <source srcSet={assetUrl("assets/backgrounds/welcome-scene.avif")} type="image/avif" />
        <img
          className="welcome-hero__image"
          src={assetUrl("assets/backgrounds/welcome-scene.webp")}
          alt="Coffret en velours bordeaux noué d’un ruban, au cœur d’un jardin enchanté"
          draggable="false"
        />
      </picture>
      <div className="welcome-hero__shade" aria-hidden="true" />
      <MagicParticles mode="ambient" />
      <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} className="welcome-hero__sound" />

      <div className="welcome-hero__content">
        <div className="welcome-hero__emblem">
          <GoldenHeart size={46} />
        </div>
        <p className="welcome-hero__eyebrow">Un décembre rien qu’à nous</p>
        <h1 id="welcome-title" className="welcome-hero__title">
          24 jours <i>de nous</i>
        </h1>
        <p className="welcome-hero__subtitle">
          Chaque jour, une nouvelle surprise.
          <br />
          Chaque surprise, un peu plus de nous.
        </p>
      </div>

      <div className={`welcome-hero__cta ${returning ? "welcome-hero__cta--returning" : ""}`}>
        <GoldenButton onClick={onOpen} data-sound="portal">
          {returning ? "Retrouver mon calendrier" : "Ouvrir mon calendrier"}
        </GoldenButton>
        <span className="welcome-hero__whisper">Une surprise se dévoile chaque jour</span>
      </div>
    </section>
  );
}
