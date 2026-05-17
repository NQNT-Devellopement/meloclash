import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./meloclash-apple.css";
import { Footer } from "@/components/navigation/Footer";
import { Navbar } from "@/components/navigation/Navbar";
import { AppProviders } from "@/providers/AppProviders";

export const metadata: Metadata = {
  metadataBase: new URL("https://meloclash.com"),
  title: {
    default: "MeloClash - Blind test musical en ligne",
    template: "%s | MeloClash"
  },
  description:
    "Lancez un blind test musical gratuit avec des extraits de 30 secondes, des artistes populaires, des genres, du multijoueur et des classements.",
  alternates: {
    canonical: "/fr/home"
  },
  openGraph: {
    title: "MeloClash - Blind test musical en ligne",
    description:
      "Devinez les titres, défiez vos amis et grimpez dans les classements avec des previews musicales légales.",
    url: "https://meloclash.com/fr/home",
    siteName: "MeloClash",
    locale: "fr_FR",
    type: "website"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090914"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html data-scroll-behavior="smooth" lang="fr">
      <body>
        <AppProviders>
          <a className="skip-link" href="#main-content">
            Aller au contenu
          </a>
          <Navbar />
          <main id="main-content">{children}</main>
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
