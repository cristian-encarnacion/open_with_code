import type { ReactNode } from "react";

interface IslaPanelProps {
  children: ReactNode;
  className?: string;
  as?: "section" | "aside" | "div" | "main";
  ariaLabel?: string;
  ariaLabelledBy?: string;
}

export function IslaPanel({
  children,
  className = "",
  as: Etiqueta = "div",
  ariaLabel,
  ariaLabelledBy,
}: IslaPanelProps) {
  return (
    <Etiqueta
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={`dm-island flex flex-col min-h-0 ${className}`}
    >
      {children}
    </Etiqueta>
  );
}
