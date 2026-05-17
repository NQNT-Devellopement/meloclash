import type { Metadata } from "next";
import { AuthPage } from "@/features/auth/AuthPage";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connectez-vous a MeloClash pour preparer votre profil joueur et vos scores de blind test.",
  alternates: {
    canonical: "/fr/login"
  }
};

export default function Page() {
  return <AuthPage mode="login" />;
}
