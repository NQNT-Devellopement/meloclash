import type { Metadata } from "next";
import { MultiplayerPage } from "@/features/multiplayer/MultiplayerPage";

export const metadata: Metadata = {
  title: "Blind test multijoueur",
  description:
    "Prévisualisez les futurs salons MeloClash avec code d'invitation, statuts joueurs et interface de classement.",
  alternates: {
    canonical: "/fr/multijoueur"
  }
};

export default function Page() {
  return <MultiplayerPage />;
}
