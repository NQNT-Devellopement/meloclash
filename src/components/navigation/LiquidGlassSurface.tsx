import type { ReactNode } from "react";

type LiquidGlassSurfaceProps = {
  children: ReactNode;
  className?: string;
  scrolled?: boolean;
};

export function LiquidGlassSurface({ children, className, scrolled = false }: LiquidGlassSurfaceProps) {
  return (
    <div className={["liquid-glass-surface", className].filter(Boolean).join(" ")} data-scrolled={scrolled}>
      <span className="liquid-glass-ambient" aria-hidden="true" />
      <span className="liquid-glass-reflection" aria-hidden="true" />
      <span className="liquid-glass-grain" aria-hidden="true" />
      <div className="liquid-glass-content">{children}</div>
    </div>
  );
}

