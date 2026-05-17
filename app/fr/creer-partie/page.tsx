import type { Metadata } from "next";
import { MultiplayerPage } from "@/features/multiplayer/MultiplayerPage";

export const metadata: Metadata = {
  title: "Créer une partie",
  description:
    "Creez une partie de blind test entre amis avec code de salon visible, copie rapide et liste des joueurs.",
  alternates: {
    canonical: "/fr/creer-partie"
  }
};

export default function Page() {
  return <MultiplayerPage variant="create" />;
}
