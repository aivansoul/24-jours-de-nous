import { useCallback, useEffect, useRef, useState } from "react";
import { SOUND_STORAGE_KEY } from "../lib/storage";

export type SoundKind =
  | "welcome"
  | "tap"
  | "portal"
  | "nav"
  | "drawer"
  | "locked"
  | "card"
  | "reveal"
  | "confirm"
  | "close"
  | "finale"
  | "enable"
  | "disable";

interface Tone {
  frequency: number;
  at: number;
  duration: number;
  volume: number;
  type?: OscillatorType;
  bell?: boolean;
}

const themes: Record<SoundKind, Tone[]> = {
  welcome: [
    { frequency: 523.25, at: 0, duration: 0.72, volume: 0.12 },
    { frequency: 659.25, at: 0.14, duration: 0.74, volume: 0.11 },
    { frequency: 783.99, at: 0.3, duration: 0.82, volume: 0.11 },
    { frequency: 1046.5, at: 0.5, duration: 1, volume: 0.1 },
    { frequency: 1567.98, at: 0.72, duration: 0.82, volume: 0.055 },
  ],
  tap: [
    { frequency: 1046.5, at: 0, duration: 0.11, volume: 0.046 },
    { frequency: 1567.98, at: 0.055, duration: 0.17, volume: 0.032 },
  ],
  portal: [
    { frequency: 392, at: 0, duration: 0.5, volume: 0.1, type: "sine" },
    { frequency: 587.33, at: 0.1, duration: 0.58, volume: 0.11 },
    { frequency: 783.99, at: 0.23, duration: 0.72, volume: 0.11 },
    { frequency: 1174.66, at: 0.4, duration: 0.9, volume: 0.09 },
  ],
  nav: [
    { frequency: 523.25, at: 0, duration: 0.2, volume: 0.075 },
    { frequency: 783.99, at: 0.09, duration: 0.28, volume: 0.07 },
  ],
  drawer: [
    { frequency: 220, at: 0, duration: 0.15, volume: 0.075, type: "sine", bell: false },
    { frequency: 659.25, at: 0.075, duration: 0.4, volume: 0.07 },
    { frequency: 987.77, at: 0.22, duration: 0.62, volume: 0.06 },
  ],
  locked: [
    { frequency: 493.88, at: 0, duration: 0.16, volume: 0.048, type: "sine" },
    { frequency: 369.99, at: 0.11, duration: 0.23, volume: 0.04, type: "sine" },
  ],
  card: [
    { frequency: 587.33, at: 0, duration: 0.38, volume: 0.085 },
    { frequency: 880, at: 0.11, duration: 0.5, volume: 0.085 },
    { frequency: 1174.66, at: 0.24, duration: 0.62, volume: 0.075 },
  ],
  reveal: [
    { frequency: 783.99, at: 0, duration: 0.46, volume: 0.095 },
    { frequency: 1046.5, at: 0.1, duration: 0.56, volume: 0.09 },
    { frequency: 1318.51, at: 0.22, duration: 0.7, volume: 0.08 },
    { frequency: 1760, at: 0.38, duration: 0.82, volume: 0.055 },
  ],
  confirm: [
    { frequency: 659.25, at: 0, duration: 0.28, volume: 0.085 },
    { frequency: 830.61, at: 0.09, duration: 0.36, volume: 0.08 },
    { frequency: 987.77, at: 0.19, duration: 0.5, volume: 0.075 },
  ],
  close: [
    { frequency: 783.99, at: 0, duration: 0.2, volume: 0.065 },
    { frequency: 523.25, at: 0.1, duration: 0.3, volume: 0.06 },
  ],
  finale: [
    { frequency: 523.25, at: 0, duration: 0.78, volume: 0.11 },
    { frequency: 659.25, at: 0.14, duration: 0.8, volume: 0.105 },
    { frequency: 783.99, at: 0.3, duration: 0.9, volume: 0.105 },
    { frequency: 1046.5, at: 0.5, duration: 1.05, volume: 0.095 },
    { frequency: 1318.51, at: 0.72, duration: 1, volume: 0.075 },
    { frequency: 1567.98, at: 0.94, duration: 1.12, volume: 0.06 },
  ],
  enable: [
    { frequency: 523.25, at: 0, duration: 0.24, volume: 0.085 },
    { frequency: 1046.5, at: 0.12, duration: 0.4, volume: 0.08 },
  ],
  disable: [
    { frequency: 659.25, at: 0, duration: 0.2, volume: 0.07 },
    { frequency: 329.63, at: 0.1, duration: 0.3, volume: 0.065 },
  ],
};

const shimmerSounds = new Set<SoundKind>(["welcome", "portal", "reveal", "finale"]);

type AudioWindow = Window &
  typeof globalThis & {
    webkitAudioContext?: typeof AudioContext;
  };

let sharedContext: AudioContext | null = null;
let sharedMaster: GainNode | null = null;

function getAudioGraph() {
  const AudioContextClass =
    window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!sharedContext || sharedContext.state === "closed") {
    sharedContext = new AudioContextClass();
    sharedMaster = sharedContext.createGain();
    sharedMaster.gain.value = 0.56;
    sharedMaster.connect(sharedContext.destination);
  }
  return sharedMaster ? { context: sharedContext, master: sharedMaster } : null;
}

function scheduleTone(context: AudioContext, master: GainNode, tone: Tone, start: number) {
  const noteStart = start + tone.at;
  const noteEnd = noteStart + tone.duration;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = tone.type ?? "sine";
  oscillator.frequency.setValueAtTime(tone.frequency, noteStart);
  envelope.gain.setValueAtTime(0.0001, noteStart);
  envelope.gain.exponentialRampToValueAtTime(tone.volume, noteStart + 0.026);
  envelope.gain.exponentialRampToValueAtTime(0.0001, noteEnd);
  oscillator.connect(envelope);
  envelope.connect(master);
  oscillator.start(noteStart);
  oscillator.stop(noteEnd + 0.03);

  if (tone.bell !== false) {
    const overtone = context.createOscillator();
    const overtoneEnvelope = context.createGain();
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(tone.frequency * 2.004, noteStart);
    overtoneEnvelope.gain.setValueAtTime(0.0001, noteStart);
    overtoneEnvelope.gain.exponentialRampToValueAtTime(tone.volume * 0.11, noteStart + 0.018);
    overtoneEnvelope.gain.exponentialRampToValueAtTime(0.0001, noteStart + tone.duration * 0.52);
    overtone.connect(overtoneEnvelope);
    overtoneEnvelope.connect(master);
    overtone.start(noteStart);
    overtone.stop(noteEnd);
  }
}

function scheduleShimmer(context: AudioContext, master: GainNode, start: number) {
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(1800, start + 0.08);
  oscillator.frequency.exponentialRampToValueAtTime(2850, start + 0.6);
  envelope.gain.setValueAtTime(0.0001, start + 0.08);
  envelope.gain.exponentialRampToValueAtTime(0.011, start + 0.26);
  envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.64);
  oscillator.connect(envelope);
  envelope.connect(master);
  oscillator.start(start + 0.08);
  oscillator.stop(start + 0.68);
}

async function playTheme(
  kind: SoundKind,
  delaySeconds = 0,
  resumeContext = true,
): Promise<boolean> {
  const graph = getAudioGraph();
  if (!graph) {
    recordSoundAttempt(kind, "unavailable");
    return false;
  }
  const { context, master } = graph;

  if (context.state !== "running" && resumeContext) {
    try {
      await context.resume();
    } catch {
      recordSoundAttempt(kind, context.state);
      return false;
    }
  }
  if (context.state !== "running") {
    recordSoundAttempt(kind, context.state);
    return false;
  }

  const start = context.currentTime + Math.max(0.012, delaySeconds);
  themes[kind].forEach((tone) => scheduleTone(context, master, tone, start));
  if (shimmerSounds.has(kind)) scheduleShimmer(context, master, start);
  recordSoundAttempt(kind, context.state);
  return true;
}

function isSoundKind(value: string | undefined): value is SoundKind {
  return Boolean(value && value in themes);
}

function recordSoundAttempt(kind: SoundKind, state: AudioContextState | "unavailable") {
  const root = document.documentElement;
  const recent = (root.dataset.soundSequence ?? "").split(",").filter(Boolean);
  root.dataset.soundSequence = [...recent, kind].slice(-12).join(",");
  root.dataset.lastSound = kind;
  root.dataset.soundState = state;
}

export function useSound() {
  const [enabled, setEnabled] = useState(
    () => window.localStorage.getItem(SOUND_STORAGE_KEY) !== "off",
  );
  const justUnlocked = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    const detachUnlock = () => {
      document.removeEventListener("pointerdown", unlockWithWelcome, true);
      document.removeEventListener("keydown", unlockWithWelcome, true);
    };

    const unlockWithWelcome = () => {
      if (!active) return;
      detachUnlock();
      window.clearTimeout(timer);
      justUnlocked.current = true;
      window.setTimeout(() => {
        justUnlocked.current = false;
      }, 420);
      void playTheme("welcome");
    };

    const timer = window.setTimeout(async () => {
      const played = await playTheme("welcome", 0, false);
      if (played && active) detachUnlock();
    }, 260);

    document.addEventListener("pointerdown", unlockWithWelcome, true);
    document.addEventListener("keydown", unlockWithWelcome, true);

    return () => {
      active = false;
      window.clearTimeout(timer);
      detachUnlock();
    };
  }, [enabled]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!enabled || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>(
        "button, a, [role='button'], [data-sound]",
      );
      if (!control || control.dataset.sound === "none" || control.hasAttribute("disabled")) return;
      const kind = isSoundKind(control.dataset.sound) ? control.dataset.sound : "tap";
      const delaySeconds = justUnlocked.current ? 0.33 : 0;
      void playTheme(kind, delaySeconds);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [enabled]);

  const toggle = useCallback(() => {
    const next = !enabled;
    window.localStorage.setItem(SOUND_STORAGE_KEY, next ? "on" : "off");
    void playTheme(next ? "enable" : "disable");
    setEnabled(next);
  }, [enabled]);

  const play = useCallback(
    (kind: SoundKind) => {
      if (enabled) void playTheme(kind);
    },
    [enabled],
  );

  return { enabled, toggle, play };
}
