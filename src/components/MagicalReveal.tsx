import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { GoldenHeart } from "./GoldenHeart";
import { MagicParticles } from "./MagicParticles";

interface MagicalRevealProps {
  onMidpoint: () => void;
  onComplete: () => void;
}

export function MagicalReveal({ onMidpoint, onComplete }: MagicalRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (reducedMotion) {
      onMidpoint();
      const timer = window.setTimeout(onComplete, 90);
      return () => window.clearTimeout(timer);
    }

    const context = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete });
      timeline
        .fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.18 })
        .fromTo(".magical-reveal__heart", { scale: 0.25, opacity: 0 }, { scale: 1.15, opacity: 1, duration: 0.48, ease: "back.out(1.7)" }, 0.08)
        .fromTo(".magical-reveal__halo", { scale: 0.2, opacity: 0 }, { scale: 2.2, opacity: 0.8, duration: 0.75, ease: "power2.out" }, 0.22)
        .fromTo(".magical-reveal__wave", { xPercent: -130 }, { xPercent: 130, duration: 0.72, ease: "power1.inOut" }, 0.58)
        .call(onMidpoint, [], 0.98)
        .to(".magical-reveal__heart", { scale: 1.5, opacity: 0, duration: 0.42 }, 1.02)
        .to(rootRef.current, { opacity: 0, duration: 0.62, ease: "power2.inOut" }, 1.12);
    }, rootRef);
    return () => context.revert();
  }, [onComplete, onMidpoint, reducedMotion]);

  return (
    <div ref={rootRef} className="magical-reveal" aria-hidden="true">
      <MagicParticles mode="reveal" />
      <div className="magical-reveal__halo" />
      <div className="magical-reveal__heart">
        <GoldenHeart size={76} />
      </div>
      <div className="magical-reveal__wave" />
    </div>
  );
}
