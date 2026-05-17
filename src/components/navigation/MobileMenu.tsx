"use client";

import Link from "next/link";
import { ArrowRight, Music2, Radio, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { NavItem } from "@/components/navigation/NavItem";
import { NAV_LINKS } from "@/components/navigation/navLinks";

export function MobileMenu({ onClose }: { onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) {
      return;
    }

    const focusable = panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    first?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || !first || !last) {
        return;
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    panel.addEventListener("keydown", onKeyDown);
    return () => panel.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="liquid-mobile-backdrop" onClick={onClose}>
      <div
        aria-labelledby="mobile-menu-title"
        aria-modal="true"
        className="liquid-mobile-panel"
        id="mobile-menu"
        onClick={(event) => event.stopPropagation()}
        ref={panelRef}
        role="dialog"
      >
        <div className="liquid-mobile-panel-head">
          <span className="liquid-mobile-brand" id="mobile-menu-title">
            <Music2 aria-hidden="true" size={17} />
            MeloClash
          </span>
          <span className="liquid-mobile-status">
            <Radio aria-hidden="true" size={14} />
            API live
          </span>
          <button aria-label="Fermer le menu mobile" className="liquid-mobile-close" onClick={onClose} type="button">
            <X aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="liquid-mobile-link-list">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);

            return <NavItem active={isActive} href={link.href} key={link.href} label={link.label} mobile onClick={onClose} />;
          })}
        </div>

        <Link className="liquid-mobile-primary" href="/fr/jeu?mode=quick" onClick={onClose}>
          <span>Lancer une partie</span>
          <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
    </div>
  );
}
