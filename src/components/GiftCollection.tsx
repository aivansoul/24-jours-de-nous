import { Check, Heart, Sparkles } from "lucide-react";
import { gifts } from "../data/gifts";
import { assetUrl } from "../lib/assets";
import { formatDiscoveryDate } from "../lib/calendar";
import type { Gift, GiftProgressMap, Point } from "../types";
import { GoldenHeart } from "./GoldenHeart";

interface GiftCollectionProps {
  progress: GiftProgressMap;
  onSelectGift: (gift: Gift, origin: Point) => void;
}

export function GiftCollection({ progress, onSelectGift }: GiftCollectionProps) {
  const discovered = gifts.filter((gift) => progress[gift.id]);
  const redeemed = discovered.filter((gift) => progress[gift.id]?.status === "redeemed");
  const available = discovered.length - redeemed.length;

  const selectGift = (gift: Gift, event: React.MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    onSelectGift(gift, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  return (
    <section className="gift-collection" aria-labelledby="collection-title">
      <div
        className="gift-collection__background"
        style={{ backgroundImage: `url(${assetUrl("assets/backgrounds/welcome-scene.webp")})` }}
        aria-hidden="true"
      />
      <header className="gift-collection__header">
        <GoldenHeart size={36} />
        <p>Notre écrin de souvenirs</p>
        <h1 id="collection-title">Mes surprises</h1>
      </header>

      <div className="gift-collection__stats" aria-label="Progression">
        <div>
          <strong>{discovered.length}</strong>
          <span>sur 24 découvertes</span>
        </div>
        <i aria-hidden="true" />
        <div>
          <strong>{available}</strong>
          <span>bons disponibles</span>
        </div>
        <i aria-hidden="true" />
        <div>
          <strong>{redeemed.length}</strong>
          <span>bons utilisés</span>
        </div>
      </div>

      {discovered.length === 0 ? (
        <div className="gift-collection__empty">
          <Sparkles size={27} />
          <h2>Ton écrin attend son premier secret</h2>
          <p>Choisis un tiroir dans le calendrier. La surprise découverte apparaîtra ici pour toujours.</p>
        </div>
      ) : (
        <div className="gift-collection__grid">
          {discovered.map((gift) => {
            const item = progress[gift.id];
            const isRedeemed = item.status === "redeemed";
            return (
              <button
                key={gift.id}
                type="button"
                className={`keepsake-card ${isRedeemed ? "is-redeemed" : ""}`}
                onClick={(event) => selectGift(gift, event)}
                data-sound="card"
                aria-label={`Consulter le cadeau du jour ${gift.day} : ${gift.title}`}
              >
                <picture>
                  <source srcSet={assetUrl(gift.image.replace(".webp", ".avif"))} type="image/avif" />
                  <img src={assetUrl(gift.image)} alt="" loading="lazy" />
                </picture>
                <span className="keepsake-card__shade" aria-hidden="true" />
                <span className="keepsake-card__number">{String(gift.day).padStart(2, "0")}</span>
                <span className="keepsake-card__status">
                  {isRedeemed ? <Check size={12} /> : <Heart size={11} fill="currentColor" />}
                  {isRedeemed ? "Utilisé" : "À garder"}
                </span>
                <span className="keepsake-card__copy">
                  <strong>{gift.title}</strong>
                  <small>Découvert le {formatDiscoveryDate(item.openedAt)}</small>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
