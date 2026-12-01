import { useCallback, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Check, Heart, Sparkles, X } from "lucide-react";
import { giftDateLabel, giftTypeLabels } from "../data/gifts";
import { assetUrl } from "../lib/assets";
import { useReducedMotion } from "../hooks/useReducedMotion";
import type { Gift, GiftProgress, Point } from "../types";
import { GoldenButton } from "./GoldenButton";
import { MagicParticles } from "./MagicParticles";

interface GiftRevealProps {
  gift: Gift;
  progress?: GiftProgress;
  origin: Point;
  newlyDiscovered: boolean;
  finalGift: boolean;
  onClose: () => void;
  onRedeem: () => void;
}

export function GiftReveal({
  gift,
  progress,
  origin,
  newlyDiscovered,
  finalGift,
  onClose,
  onRedeem,
}: GiftRevealProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [closing, setClosing] = useState(false);
  const reducedMotion = useReducedMotion();

  const requestClose = useCallback(() => {
    if (closing) return;
    setClosing(true);
    if (reducedMotion) {
      onClose();
      return;
    }
    gsap.to(cardRef.current, {
      x: origin.x - window.innerWidth / 2,
      y: origin.y - window.innerHeight / 2,
      scale: 0.18,
      opacity: 0,
      duration: 0.42,
      ease: "power2.in",
    });
    gsap.to(".gift-reveal__backdrop", { opacity: 0, duration: 0.38 });
    window.setTimeout(onClose, 430);
  }, [closing, onClose, origin.x, origin.y, reducedMotion]);

  useLayoutEffect(() => {
    returnFocusRef.current = document.activeElement as HTMLElement | null;
    const app = document.getElementById("app-shell");
    app?.setAttribute("inert", "");
    document.body.classList.add("modal-open");
    closeRef.current?.focus();

    if (!reducedMotion) {
      const offsetX = origin.x - window.innerWidth / 2;
      const offsetY = origin.y - window.innerHeight / 2;
      const context = gsap.context(() => {
        gsap.fromTo(".gift-reveal__backdrop", { opacity: 0 }, { opacity: 1, duration: 0.38 });
        gsap.fromTo(
          cardRef.current,
          { x: offsetX, y: offsetY, scale: newlyDiscovered ? 0.12 : 0.72, rotationY: -10, rotationX: 9, opacity: 0 },
          { x: 0, y: 0, scale: 1, rotationY: 0, rotationX: 0, opacity: 1, duration: newlyDiscovered ? 0.92 : 0.5, ease: "power3.out" },
        );
        gsap.fromTo(".gift-card__copy > *", { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, stagger: 0.055, delay: newlyDiscovered ? 0.55 : 0.25 });
      }, rootRef);
      return () => {
        context.revert();
        app?.removeAttribute("inert");
        document.body.classList.remove("modal-open");
        returnFocusRef.current?.focus();
      };
    }

    return () => {
      app?.removeAttribute("inert");
      document.body.classList.remove("modal-open");
      returnFocusRef.current?.focus();
    };
  }, [newlyDiscovered, origin.x, origin.y, reducedMotion]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (confirming) setConfirming(false);
        else requestClose();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [confirming, requestClose]);

  const confirmRedeem = () => {
    onRedeem();
    setConfirming(false);
  };

  const redeemed = progress?.status === "redeemed";

  return (
    <div ref={rootRef} className="gift-reveal">
      <button
        className="gift-reveal__backdrop"
        type="button"
        aria-label="Fermer la surprise"
        onClick={requestClose}
        data-sound="close"
      />
      <MagicParticles mode={finalGift ? "celebration" : gift.special ? "celebration" : "drawer"} origin={origin} />
      <article
        ref={cardRef}
        className={`gift-card ${gift.special || finalGift ? "gift-card--special" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`gift-title-${gift.id}`}
      >
        <button
          ref={closeRef}
          className="gift-card__close"
          type="button"
          onClick={requestClose}
          data-sound="close"
          aria-label="Fermer"
        >
          <X size={20} />
        </button>

        <div className="gift-card__visual">
          <picture>
            <source srcSet={assetUrl(gift.image.replace(".webp", ".avif"))} type="image/avif" />
            <img src={assetUrl(gift.image)} alt="" />
          </picture>
          <div className="gift-card__visual-shade" aria-hidden="true" />
          <span className="gift-card__day">Jour {String(gift.day).padStart(2, "0")}</span>
          {finalGift && (
            <span className="gift-card__finale-label">
              <Sparkles size={13} /> La dernière merveille
            </span>
          )}
        </div>

        <div className="gift-card__copy">
          <p className="gift-card__date">{giftDateLabel(gift.day)}</p>
          <h2 id={`gift-title-${gift.id}`}>{gift.title}</h2>
          <div className="gift-card__ornament" aria-hidden="true">
            <span /> <Heart size={14} fill="currentColor" /> <span />
          </div>
          <p className="gift-card__description">{gift.description}</p>
          <span className="gift-card__type">{giftTypeLabels[gift.type]}</span>
          <p className="gift-card__consent">
            Une invitation à partager selon nos envies mutuelles, librement et sans obligation.
          </p>
        </div>

        <div className="gift-card__actions">
          <button type="button" className="text-button" onClick={requestClose} data-sound="close">
            {newlyDiscovered ? "Garder mon cadeau" : "Refermer la carte"}
          </button>
          {!redeemed ? (
            <GoldenButton compact onClick={() => setConfirming(true)} data-sound="confirm">
              Utiliser mon cadeau
            </GoldenButton>
          ) : (
            <span className="gift-card__redeemed">
              <Check size={16} /> Cadeau utilisé
            </span>
          )}
        </div>

        {confirming && (
          <div className="redeem-confirmation" role="alertdialog" aria-modal="true" aria-labelledby="redeem-title">
            <div className="redeem-confirmation__panel">
              <GoldenHeartSmall />
              <h3 id="redeem-title">Utiliser ce cadeau&nbsp;?</h3>
              <p>Il sera marqué comme utilisé, mais restera précieusement visible dans tes surprises.</p>
              <button type="button" className="confirmation-primary" onClick={confirmRedeem} data-sound="confirm" autoFocus>
                Oui, utiliser ce cadeau
              </button>
              <button type="button" className="text-button" onClick={() => setConfirming(false)} data-sound="close">
                Pas maintenant
              </button>
            </div>
          </div>
        )}
      </article>
    </div>
  );
}

function GoldenHeartSmall() {
  return (
    <span className="redeem-confirmation__heart" aria-hidden="true">
      <Heart size={28} fill="currentColor" />
    </span>
  );
}
