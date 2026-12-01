import { Heart } from "lucide-react";

interface GoldenHeartProps {
  className?: string;
  size?: number;
}

export function GoldenHeart({ className = "", size = 44 }: GoldenHeartProps) {
  return (
    <span className={`golden-heart ${className}`} aria-hidden="true">
      <Heart size={size} strokeWidth={1.35} fill="currentColor" />
    </span>
  );
}
