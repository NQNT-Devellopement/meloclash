import type { Metadata } from "next";
import { MultiplayerPage } from "@/features/multiplayer/MultiplayerPage";

export const metadata: Metadata = {
  title: "Créer un salon multijoueur",
  description:
    "Creez une partie de blind test entre amis avec code de salon visible, copie rapide et liste des joueurs.",
  alternates: {
    canonical: "/fr/multijoueur/creer"
  }
};

export default function Page() {
  return <MultiplayerPage variant="create" />;
}
