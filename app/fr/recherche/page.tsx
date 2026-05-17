import type { Metadata } from "next";
import { ArtistSearchPage } from "@/features/search/ArtistSearchPage";

export const metadata: Metadata = {
  title: "Recherche artistes et titres",
  description:
    "Recherchez un artiste ou un titre et lancez un blind test avec des previews audio légales de 30 secondes.",
  alternates: {
    canonical: "/fr/recherche"
  }
};

export default function Page() {
  return <ArtistSearchPage />;
}
