import Link from "next/link";
import { ListMusic } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { popularGenres } from "@/data/site";

export function GenresPage() {
  return (
    <div className="container page-shell">
      <section className="section">
        <div className="stack">
          <Badge tone="blue">Catégories musicales</Badge>
          <h1 className="page-title">Choisissez un genre.</h1>
          <p className="lede">
            Chaque catégorie récupère des titres dynamiques via Deezer, puis complète avec iTunes si nécessaire.
          </p>
        </div>
      </section>
      <section className="grid-auto">
        {popularGenres.map((genre) => (
          <Card className="game-card" key={genre.slug}>
            <div className="game-card-head">
              <span className="feature-icon" aria-hidden="true">
                <ListMusic size={22} />
              </span>
              <h2>{genre.name}</h2>
            </div>
            <p className="text-muted">{genre.tone}</p>
            <div className="cluster">
              <Link className="btn btn-primary" href={`/fr/jeu?genre=${genre.slug}`}>
                Jouer
              </Link>
              <Link className="btn btn-secondary" href={`/fr/genre/${genre.slug}`}>
                Voir
              </Link>
            </div>
          </Card>
        ))}
      </section>
    </div>
  );
}
