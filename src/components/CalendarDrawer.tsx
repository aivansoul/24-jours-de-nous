import { Check, Heart, LockKeyhole } from "lucide-react";
import { assetUrl } from "../lib/assets";
import type { DrawerState, Gift } from "../types";

interface CalendarDrawerProps {
  gift: Gift;
  state: DrawerState;
  position: React.CSSProperties;
  opening: boolean;
  onActivate: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

const stateLabels: Record<DrawerState, string> = {
  locked: "indisponible aujourd’hui",
  available: "disponible",
  today: "surprise du jour",
  discovered: "déjà ouvert",
  redeemed: "utilisé",
};

export function CalendarDrawer({
  gift,
  state,
  position,
  opening,
  onActivate,
}: CalendarDrawerProps) {
  const unavailable = state === "locked" || state === "discovered" || state === "redeemed";
  const accessibleTitle = state === "locked" ? "surprise au choix" : gift.title;

  return (
    <button
      type="button"
      className={`calendar-drawer calendar-drawer--${state} ${opening ? "is-opening" : ""}`}
      style={position}
      onClick={onActivate}
      aria-disabled={unavailable}
      aria-label={`Tiroir ${String(gift.day).padStart(2, "0")} — ${accessibleTitle} — ${stateLabels[state]}`}
      data-day={gift.day}
      data-state={state}
      data-sound={state === "available" || state === "today" ? "drawer" : "locked"}
    >
      <span className="calendar-drawer__cavity" aria-hidden="true" />
      <span
        className="calendar-drawer__physical"
        style={{ backgroundImage: `url(${assetUrl("assets/calendar/drawer-closed.webp")})` }}
        aria-hidden="true"
      />
      <span className="calendar-drawer__number" aria-hidden="true">
        {String(gift.day).padStart(2, "0")}
      </span>
      <span className="calendar-drawer__status" aria-hidden="true">
        {state === "locked" && <LockKeyhole size={10} />}
        {state === "discovered" && <Heart size={11} fill="currentColor" />}
        {state === "redeemed" && <Check size={12} />}
      </span>
      {state === "available" && <span className="calendar-drawer__glint" aria-hidden="true" />}
    </button>
  );
}
