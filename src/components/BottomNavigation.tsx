import { CalendarDays, Heart, Home } from "lucide-react";
import type { AppScreen } from "../types";

interface BottomNavigationProps {
  active: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

const items = [
  { id: "welcome" as const, label: "Accueil", icon: Home },
  { id: "calendar" as const, label: "Calendrier", icon: CalendarDays },
  { id: "collection" as const, label: "Mes surprises", icon: Heart },
];

export function BottomNavigation({ active, onNavigate }: BottomNavigationProps) {
  return (
    <nav className="bottom-navigation" aria-label="Navigation principale">
      <div className="bottom-navigation__inner">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`bottom-navigation__item ${active === id ? "is-active" : ""}`}
            type="button"
            onClick={() => onNavigate(id)}
            data-sound="nav"
            aria-current={active === id ? "page" : undefined}
          >
            <span className="bottom-navigation__icon">
              <Icon size={22} strokeWidth={1.45} />
            </span>
            <span>{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
