import { useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { X } from "lucide-react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { GoldenButton } from "./GoldenButton";
import { GoldenHeart } from "./GoldenHeart";
import { MagicParticles } from "./MagicParticles";

interface FinaleCelebrationProps {
  onClose: () => void;
}

export function FinaleCelebration({ onClose }: FinaleCelebrationProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const app = document.getElementById("app-shell");
    app?.setAttribute("inert", "");
    document.body.classList.add("modal-open");
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      app?.removeAttribute("inert");
      document.body.classList.remove("modal-open");
    };
  }, [onClose]);

  useLayoutEffect(() => {
    if (reducedMotion) return;
    const context = gsap.context(() => {
      gsap
        .timeline()
        .fromTo(rootRef.current, { opacity: 0 }, { opacity: 1, duration: 0.5 })
        .fromTo(".finale-celebration__heart", { scale: 0.25, rotate: -10 }, { scale: 1, rotate: 0, duration: 0.8, ease: "back.out(1.7)" }, 0.15)
        .fromTo(".finale-celebration__content > *:not(.finale-celebration__heart)", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.12 }, 0.55);
    }, rootRef);
    return () => context.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef} className="finale-celebration" role="dialog" aria-modal="true" aria-labelledby="finale-title">
      <MagicParticles mode="celebration" />
      <button ref={closeRef} className="finale-celebration__close" type="button" onClick={onClose} data-sound="close" aria-label="Fermer">
        <X size={20} />
      </button>
      <div className="finale-celebration__content">
        <div className="finale-celebration__heart">
          <GoldenHeart size={78} />
        </div>
        <p className="finale-celebration__eyebrow">Vingt-quatre secrets, une seule histoire</p>
        <h2 id="finale-title">Le calendrier se referme.<br /><i>Notre magie, jamais.</i></h2>
        <div className="finale-celebration__rule" aria-hidden="true"><span /><b>✦</b><span /></div>
        <p className="finale-celebration__message">
          N’oublions jamais que ces petites attentions ne sont pas réservées à Noël, ni à une seule fois par an.
        </p>
        <p className="finale-celebration__message finale-celebration__message--gold">
          La vie de rêve se crée au quotidien&nbsp;: un regard, un mot, un geste — un peu de magie qui ne coûte rien, mais qui change tout.
        </p>
        <GoldenButton onClick={onClose} data-sound="confirm">Continuer à faire vivre la magie</GoldenButton>
      </div>
    </div>
  );
}
