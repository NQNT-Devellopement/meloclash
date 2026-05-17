import type { Metadata } from "next";
import { MultiplayerPage } from "@/features/multiplayer/MultiplayerPage";

export const metadata: Metadata = {
  title: "Blind test multijoueur",
  description:
    "Creez un salon MeloClash, partagez un code, affichez les joueurs, les statuts pret et le classement live.",
  alternates: {
    canonical: "/multijoueur"
  }
};

export default function Page() {
  return <MultiplayerPage />;
}
