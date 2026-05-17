import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { GamePage } from "@/features/game/GamePage";

export const metadata: Metadata = {
  title: "Jeu blind test",
  description:
    "Lancez une partie de blind test musical avec timer, score, combo, réponses mélangées et previews audio légales.",
  alternates: {
    canonical: "/fr/game"
  }
};

export default function Page() {
  return (
    <Suspense fallback={<div className="container page-shell"><LoadingSkeleton count={4} /></div>}>
      <GamePage />
    </Suspense>
  );
}
