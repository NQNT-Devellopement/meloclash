import Link from "next/link";
import { Play } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { popularGenres } from "@/data/site";

export function GenreLandingPage({ slug }: { slug: string }) {
  const genre = popularGenres.find((item) => item.slug === slug) ?? {
    deezerId: 0,
    name: slug,
    slug,
    tone: "Une sélection générée dynamiquement avec previews audio."
  };

  return (
    <div className="container page-shell">
      <section className="grid-two">
        <div className="stack">
          <div className="cluster">
            <Badge tone="rose">Genre</Badge>
            <Badge>Deezer chart</Badge>
          </div>
          <h1 className="page-title">Blind test {genre.name}</h1>
          <p className="lede">
            {genre.tone}. MeloClash mélange les titres disponibles et filtre automatiquement les morceaux sans preview
            audio.
          </p>
          <div className="cluster">
            <Link className="btn btn-primary" href={`/fr/jeu?genre=${genre.slug}`}>
              <Play aria-hidden="true" size={18} />
              Lancer ce genre
            </Link>
            <Link className="btn btn-secondary" href="/fr/genres">
              Tous les genres
            </Link>
          </div>
        </div>
        <Card className="game-card">
          <h2>Règles du mode genre</h2>
          <p className="text-muted">
            Les mauvaises réponses viennent du même pool de titres API. Le titre et l'artiste restent masqués pendant
            l'extrait.
          </p>
        </Card>
      </section>
    </div>
  );
}
