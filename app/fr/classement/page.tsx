import type { Metadata } from "next";
import { LeaderboardPage } from "@/features/leaderboard/LeaderboardPage";

export const metadata: Metadata = {
  title: "Classement blind test",
  description:
    "Classement MeloClash global, par artiste et par genre, avec rangs, scores et badges visuels.",
  alternates: {
    canonical: "/fr/classement"
  }
};

export default function Page() {
  return <LeaderboardPage />;
}
