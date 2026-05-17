import type { Metadata } from "next";
import { MultiplayerPage } from "@/features/multiplayer/MultiplayerPage";

export const metadata: Metadata = {
  title: "Lobby multijoueur",
  description:
    "Lobby MeloClash avec code de salon, hote, joueurs, statut pret et classement live.",
  alternates: {
    canonical: "/fr/multijoueur/lobby"
  }
};

export default function Page() {
  return <MultiplayerPage variant="lobby" />;
}
