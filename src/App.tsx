import { useCallback, useEffect, useState } from "react";
import { BottomNavigation } from "./components/BottomNavigation";
import { CalendarScene } from "./components/CalendarScene";
import { FinaleCelebration } from "./components/FinaleCelebration";
import { GiftCollection } from "./components/GiftCollection";
import { GiftReveal } from "./components/GiftReveal";
import { MagicalReveal } from "./components/MagicalReveal";
import { WelcomeHero } from "./components/WelcomeHero";
import { useGiftProgress } from "./hooks/useGiftProgress";
import { useSound } from "./hooks/useSound";
import {
  FINALE_STORAGE_KEY,
  hasFinaleBeenSeen,
  markFinaleSeen,
  PROGRESS_STORAGE_KEY,
  SOUND_STORAGE_KEY,
} from "./lib/storage";
import type { AppScreen, Gift, Point } from "./types";

const initialSearchParams = new URLSearchParams(window.location.search);
if (import.meta.env.DEV && initialSearchParams.get("reset") === "1") {
  window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  window.localStorage.removeItem(FINALE_STORAGE_KEY);
  window.localStorage.setItem(SOUND_STORAGE_KEY, "on");
  initialSearchParams.delete("reset");
  const remainingQuery = initialSearchParams.toString();
  window.history.replaceState(
    {},
    "",
    `${window.location.pathname}${remainingQuery ? `?${remainingQuery}` : ""}${window.location.hash}`,
  );
}

interface SelectedGift {
  gift: Gift;
  origin: Point;
  newlyDiscovered: boolean;
  finalGift: boolean;
  fromDrawer: boolean;
}

export default function App() {
  const { progress, discoverGift, redeemGift } = useGiftProgress();
  const preview =
    import.meta.env.DEV && new URLSearchParams(window.location.search).get("preview") === "1";
  const finalePreview =
    import.meta.env.DEV && new URLSearchParams(window.location.search).get("finale") === "1";
  const [screen, setScreen] = useState<AppScreen>("welcome");
  const [hasEntered, setHasEntered] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [selected, setSelected] = useState<SelectedGift | null>(null);
  const [finaleSeen, setFinaleSeen] = useState(hasFinaleBeenSeen);
  const [finaleDismissed, setFinaleDismissed] = useState(false);
  const { enabled: soundEnabled, toggle: toggleSound, play: playSound } = useSound();
  const showFinale =
    !finaleDismissed &&
    (finalePreview || (!selected && Object.keys(progress).length === 24 && !finaleSeen));

  useEffect(() => {
    const synchronizeFinale = (event: StorageEvent) => {
      if (event.key === FINALE_STORAGE_KEY && event.newValue === "1") {
        setFinaleSeen(true);
        setFinaleDismissed(true);
      }
    };
    window.addEventListener("storage", synchronizeFinale);
    return () => window.removeEventListener("storage", synchronizeFinale);
  }, []);

  const beginReveal = () => {
    if (revealing) return;
    setRevealing(true);
  };

  const revealMidpoint = useCallback(() => {
    setHasEntered(true);
    setScreen("calendar");
  }, []);

  const revealComplete = useCallback(() => setRevealing(false), []);

  const openFromDrawer = async (gift: Gift, origin: Point) => {
    if (selected) return false;
    const attempt = await discoverGift(gift.id, preview);
    if (!attempt.discovered) return false;
    const finalGift = Object.keys(attempt.progress).length === 24;
    setSelected({ gift, origin, newlyDiscovered: true, finalGift, fromDrawer: true });
    window.setTimeout(() => playSound("reveal"), 210);
    return true;
  };

  const openFromCollection = (gift: Gift, origin: Point) => {
    if (selected) return;
    setSelected({ gift, origin, newlyDiscovered: false, finalGift: false, fromDrawer: false });
    window.setTimeout(() => playSound("reveal"), 140);
  };

  const closeGift = () => setSelected(null);

  const closeFinale = useCallback(() => {
    markFinaleSeen();
    setFinaleSeen(true);
    setFinaleDismissed(true);
  }, []);

  const navigate = (nextScreen: AppScreen) => {
    setHasEntered(true);
    setScreen(nextScreen);
    if (nextScreen === "welcome") window.setTimeout(() => playSound("welcome"), 110);
  };

  useEffect(() => {
    if (showFinale) playSound("finale");
  }, [showFinale, playSound]);

  return (
    <>
      <div id="app-shell" className={`app-shell app-shell--${screen}`}>
        {screen === "welcome" && (
          <WelcomeHero
            onOpen={beginReveal}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
            returning={hasEntered}
          />
        )}

        {screen === "calendar" && (
          <CalendarScene
            progress={progress}
            selectedGiftId={selected?.fromDrawer ? selected.gift.id : undefined}
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
            onOpenGift={openFromDrawer}
          />
        )}

        {screen === "collection" && (
          <GiftCollection progress={progress} onSelectGift={openFromCollection} />
        )}

        {hasEntered && <BottomNavigation active={screen} onNavigate={navigate} />}
      </div>

      {revealing && <MagicalReveal onMidpoint={revealMidpoint} onComplete={revealComplete} />}

      {selected && (
        <GiftReveal
          gift={selected.gift}
          progress={progress[selected.gift.id]}
          origin={selected.origin}
          newlyDiscovered={selected.newlyDiscovered}
          finalGift={selected.finalGift}
          onClose={closeGift}
          onRedeem={() => {
            redeemGift(selected.gift.id);
          }}
        />
      )}

      {showFinale && <FinaleCelebration onClose={closeFinale} />}
    </>
  );
}
