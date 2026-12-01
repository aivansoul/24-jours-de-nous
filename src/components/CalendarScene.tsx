import { useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import { gifts } from "../data/gifts";
import { useCalendarDate } from "../hooks/useCalendarDate";
import { assetUrl } from "../lib/assets";
import { giftOpenedOnDate, getDrawerState } from "../lib/calendar";
import type { Gift, GiftProgressMap, Point } from "../types";
import { CalendarDrawer } from "./CalendarDrawer";
import { MagicParticles } from "./MagicParticles";
import { SoundToggle } from "./SoundToggle";

interface CalendarSceneProps {
  progress: GiftProgressMap;
  selectedGiftId?: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenGift: (gift: Gift, origin: Point) => Promise<boolean>;
}

const columns = [
  { x: 255, width: 127 },
  { x: 392, width: 125 },
  { x: 527, width: 125 },
  { x: 661, width: 126 },
];

const rows = [
  { y: 179, height: 107 },
  { y: 287, height: 106 },
  { y: 393, height: 108 },
  { y: 502, height: 106 },
  { y: 608, height: 107 },
  { y: 715, height: 109 },
];

const toPercent = (value: number, total: number) => `${(value / total) * 100}%`;

export function CalendarScene({
  progress,
  selectedGiftId,
  soundEnabled,
  onToggleSound,
  onOpenGift,
}: CalendarSceneProps) {
  const { now, preview, calendarStarted } = useCalendarDate();
  const [notice, setNotice] = useState("");
  const [burst, setBurst] = useState<{ point: Point; key: number } | null>(null);
  const noticeTimer = useRef<number | null>(null);
  const burstKey = useRef(0);
  const openedToday = useMemo(() => giftOpenedOnDate(progress, now), [now, progress]);
  const canOpenToday = preview || (calendarStarted && !openedToday);
  const discoveredCount = Object.keys(progress).length;
  const calendarDateLabel = new Intl.DateTimeFormat("fr-BE", {
    timeZone: "Europe/Brussels",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);

  const showNotice = (message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 3300);
  };

  const handleDrawer = async (gift: Gift, event: React.MouseEvent<HTMLButtonElement>) => {
    const giftProgress = progress[gift.id];
    if (giftProgress) {
      showNotice("Ce tiroir a déjà livré son secret. Retrouve-le dans Mes surprises.");
      return;
    }
    if (!calendarStarted && !preview) {
      showNotice("Encore un peu de patience… Le calendrier s’éveille le 1er décembre.");
      return;
    }
    if (!canOpenToday) {
      showNotice("La magie d’aujourd’hui a déjà été choisie. Un nouveau tiroir t’attendra demain.");
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const point = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const opened = await onOpenGift(gift, point);
    if (!opened) {
      showNotice("La magie d’aujourd’hui a déjà été choisie dans un autre onglet.");
      return;
    }
    burstKey.current += 1;
    setBurst({ point, key: burstKey.current });
  };

  return (
    <section className="calendar-scene" aria-labelledby="calendar-title">
      <div
        className="calendar-scene__backdrop"
        style={{ backgroundImage: `url(${assetUrl("assets/backgrounds/welcome-scene.webp")})` }}
        aria-hidden="true"
      />
      <MagicParticles mode="ambient" />
      {burst && <MagicParticles key={burst.key} mode="drawer" origin={burst.point} />}

      <header className="calendar-scene__header">
        <div>
          <p>{preview ? "Mode aperçu · 24 surprises" : calendarDateLabel}</p>
          <h1 id="calendar-title">Choisis ta magie du jour</h1>
        </div>
        <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} />
      </header>

      <div className="calendar-scene__stage">
        <picture>
          <source srcSet={assetUrl("assets/calendar/calendar-panel.avif")} type="image/avif" />
          <img
            className="calendar-scene__panel"
            src={assetUrl("assets/calendar/calendar-panel.webp")}
            alt="Calendrier en velours bordeaux à vingt-quatre tiroirs, encadré d’or"
            draggable="false"
          />
        </picture>
        <div className="calendar-scene__drawers" aria-label="Les 24 tiroirs du calendrier">
          {gifts.map((gift, index) => {
            const column = columns[index % 4];
            const row = rows[Math.floor(index / 4)];
            const state = getDrawerState(progress[gift.id], canOpenToday);
            return (
              <CalendarDrawer
                key={gift.id}
                gift={gift}
                state={state}
                opening={selectedGiftId === gift.id}
                onActivate={(event) => handleDrawer(gift, event)}
                position={{
                  left: toPercent(column.x, 1040),
                  top: toPercent(row.y, 1080),
                  width: toPercent(column.width, 1040),
                  height: toPercent(row.height, 1080),
                }}
              />
            );
          })}
        </div>
      </div>

      <div className="calendar-scene__guidance" aria-hidden="true">
        <Sparkles size={14} />
        <span>
          {openedToday && !preview
            ? "La surprise du jour est précieusement gardée"
            : `${24 - discoveredCount} tiroir${24 - discoveredCount > 1 ? "s" : ""} à découvrir · un seul choix aujourd’hui`}
        </span>
      </div>

      <div className={`calendar-notice ${notice ? "is-visible" : ""}`} role="status" aria-live="polite">
        {notice}
      </div>
    </section>
  );
}
