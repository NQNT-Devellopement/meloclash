import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="stack">
          <Link className="brand" href="/fr/home">
            <span className="brand-mark" aria-hidden="true">
              M
            </span>
            MeloClash
          </Link>
          <p className="lede">
            Blind test musical en ligne avec previews légales de 30 secondes. Aucun titre complet n'est téléchargé,
            stocke ou diffuse.
          </p>
          <div className="cluster">
            <Badge tone="mint">Deezer API</Badge>
            <Badge tone="blue">iTunes fallback</Badge>
            <Badge tone="rose">SEO ready</Badge>
          </div>
        </div>
        <nav aria-label="Navigation pied de page" className="cluster">
          <Link className="nav-link" href="/fr/artistes">
            Artistes
          </Link>
          <Link className="nav-link" href="/fr/genres">
            Genres
          </Link>
          <Link className="nav-link" href="/fr/classement">
            Classement
          </Link>
          <Link className="nav-link" href="/fr/login">
            Connexion
          </Link>
        </nav>
      </div>
    </footer>
  );
}
