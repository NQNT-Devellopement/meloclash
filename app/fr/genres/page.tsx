import type { Metadata } from "next";
import { GenresPage } from "@/features/genres/GenresPage";

export const metadata: Metadata = {
  title: "Genres musicaux pour blind test",
  description:
    "Choisissez un genre musical et lancez une partie de blind test générée avec des previews audio légales.",
  alternates: {
    canonical: "/fr/genres"
  }
};

export default function Page() {
  return <GenresPage />;
}
