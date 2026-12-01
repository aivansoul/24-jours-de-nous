import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";

interface GoldenButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  compact?: boolean;
}

export function GoldenButton({
  children,
  className = "",
  compact = false,
  ...props
}: GoldenButtonProps) {
  return (
    <button
      className={`golden-button ${compact ? "golden-button--compact" : ""} ${className}`}
      {...props}
    >
      <span className="golden-button__shine" aria-hidden="true" />
      <span className="golden-button__label">{children}</span>
      <ArrowRight className="golden-button__arrow" size={compact ? 17 : 21} />
    </button>
  );
}
