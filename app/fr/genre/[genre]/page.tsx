import type { Metadata } from "next";
import { popularGenres } from "@/data/site";
import { GenreLandingPage } from "@/features/genres/GenreLandingPage";

type Props = {
  params: Promise<{ genre: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { genre } = await params;
  const entry = popularGenres.find((item) => item.slug === genre);
  const name = entry?.name ?? genre;

  return {
    title: `Blind test ${name}`,
    description: `Lancez un blind test ${name} avec des previews audio courtes et des réponses issues de l'API musicale.`,
    alternates: {
      canonical: `/fr/genre/${genre}`
    }
  };
}

export default async function Page({ params }: Props) {
  const { genre } = await params;
  return <GenreLandingPage slug={genre} />;
}
