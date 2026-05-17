import type { Metadata } from "next";
import { HomePage } from "@/features/home/HomePage";

export const metadata: Metadata = {
  title: "Blind test musical gratuit en ligne",
  description:
    "Jouez a MeloClash : blind test musical gratuit avec extraits Deezer/iTunes, artistes populaires, genres, multijoueur et classements.",
  alternates: {
    canonical: "/fr/home"
  }
};

export default function Page() {
  return <HomePage />;
}
