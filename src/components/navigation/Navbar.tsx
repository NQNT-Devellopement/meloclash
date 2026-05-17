"use client";

import Link from "next/link";
import { Menu, Music2, Radio, Swords } from "lucide-react";
import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { LiquidGlassSurface } from "@/components/navigation/LiquidGlassSurface";
import { MobileMenu } from "@/components/navigation/MobileMenu";
import { NavItem } from "@/components/navigation/NavItem";
import { NAV_LINKS } from "@/components/navigation/navLinks";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const activeIndex = NAV_LINKS.findIndex((link) => pathname === link.href || pathname.startsWith(`${link.href}/`));
  const navStyle = {
    "--active-index": Math.max(activeIndex, 0),
    "--nav-count": NAV_LINKS.length
  } as CSSProperties;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    let frame = 0;

    const updateScrollState = () => {
      frame = 0;
      setScrolled(window.scrollY > 18);
    };

    const onScroll = () => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  return (
    <header className="liquid-nav-shell" data-menu-open={open} data-scrolled={scrolled}>
      <div className="liquid-nav-frame">
        <LiquidGlassSurface className="liquid-nav-bar liquid-navbar" scrolled={scrolled}>
          <Link className="liquid-brand" href="/fr/home" aria-label="Accueil MeloClash">
            <span className="liquid-brand-mark" aria-hidden="true">
              <Music2 size={19} />
            </span>
            <span className="liquid-brand-copy">
              <span className="liquid-brand-text">MeloClash</span>
              <span className="liquid-brand-sub">Blind test live</span>
            </span>
          </Link>

          <nav
            aria-label="Navigation principale"
            className="liquid-nav-links"
            data-has-active={activeIndex >= 0}
            style={navStyle}
          >
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);

              return <NavItem active={isActive} href={link.href} key={link.href} label={link.label} />;
            })}
          </nav>

          <div className="liquid-nav-actions">
            <span className="liquid-nav-status">
              <Radio aria-hidden="true" size={15} />
              API live
            </span>
            <Link className="liquid-nav-cta" href="/fr/jeu?mode=quick">
              <Swords aria-hidden="true" size={17} />
              <span>Jouer</span>
            </Link>
          </div>

          <button
            aria-controls="mobile-menu"
            aria-expanded={open}
            aria-label={open ? "Fermer le menu mobile" : "Ouvrir le menu mobile"}
            className="liquid-mobile-toggle"
            onClick={() => setOpen((value) => !value)}
            type="button"
          >
            <Menu aria-hidden="true" size={21} />
          </button>
        </LiquidGlassSurface>
        {open ? <MobileMenu onClose={() => setOpen(false)} /> : null}
      </div>
    </header>
  );
}
