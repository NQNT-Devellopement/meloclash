import type { Metadata } from "next";
import { artistNameFromSlug } from "@/data/site";
import { ArtistLandingPage } from "@/features/landing/ArtistLandingPage";

type Props = {
  params: Promise<{ artist: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { artist } = await params;
  const name = artistNameFromSlug(artist);

  return {
    title: `Blind test ${name}`,
    description: `Lancez un blind test ${name} avec des extraits audio courts, des réponses mélangées et un score rapide.`,
    alternates: {
      canonical: `/fr/blind-test-artiste/${artist}`
    }
  };
}

export default async function Page({ params }: Props) {
  const { artist } = await params;
  return <ArtistLandingPage artistName={artistNameFromSlug(artist)} />;
}
