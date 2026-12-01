import { Volume2, VolumeX } from "lucide-react";

interface SoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
  className?: string;
}

export function SoundToggle({ enabled, onToggle, className = "" }: SoundToggleProps) {
  return (
    <button
      className={`icon-button sound-toggle ${className}`}
      type="button"
      onClick={onToggle}
      data-sound="none"
      aria-label={enabled ? "Couper le son" : "Activer le son"}
      aria-pressed={enabled}
    >
      {enabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
    </button>
  );
}
