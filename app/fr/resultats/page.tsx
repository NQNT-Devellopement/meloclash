import type { Metadata } from "next";
import { ResultsPage } from "@/features/results/ResultsPage";

export const metadata: Metadata = {
  title: "Résultats blind test",
  description:
    "Consultez votre score final MeloClash, vos bonnes réponses, vos erreurs et votre temps moyen après une partie.",
  alternates: {
    canonical: "/fr/resultats"
  }
};

export default function Page() {
  return <ResultsPage />;
}
