import type { Metadata } from "next";
import { PremiumPage } from "@/features/premium/PremiumPage";

export const metadata: Metadata = {
  title: "Premium",
  description:
    "Decouvrez le comparatif Gratuit vs Premium de MeloClash, sans paiement invente tant que le backend n'est pas active.",
  alternates: {
    canonical: "/fr/premium"
  }
};

export default function Page() {
  return <PremiumPage />;
}
