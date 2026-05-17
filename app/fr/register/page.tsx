import type { Metadata } from "next";
import { AuthPage } from "@/features/auth/AuthPage";

export const metadata: Metadata = {
  title: "Inscription",
  description: "Creez votre profil MeloClash pour vos blind tests musicaux et futurs classements.",
  alternates: {
    canonical: "/fr/register"
  }
};

export default function Page() {
  return <AuthPage mode="register" />;
}
