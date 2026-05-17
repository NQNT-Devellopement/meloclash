import Link from "next/link";
import { Crown, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export function PremiumPage() {
  const rows = [
    ["Parties rapides", "Inclus", "Inclus"],
    ["Previews 30 secondes", "Inclus", "Inclus"],
    ["Historique avancé", "Local", "Étendu quand le backend sera branché"],
    ["Salons personnalisés", "Interface standard", "Options réservées à l'offre Premium"],
    ["Paiement", "Aucun", "Non activé tant que le backend n'existe pas"]
  ];

  return (
    <div className="container page-shell">
      <section className="grid-two">
        <div className="stack">
          <div className="cluster">
            <Badge tone="rose">Premium</Badge>
            <Badge>Sans paiement inventé</Badge>
          </div>
          <h1 className="page-title">Une offre premium claire, pas agressive.</h1>
          <p className="lede">
            La page présente les avantages possibles sans simuler d'achat. Elle est prête à être branchée à un backend
            de paiement quand il existera.
          </p>
          <Link className="btn btn-primary" href="/fr/register">
            Créer un profil
          </Link>
        </div>
        <Card className="game-card">
          <span className="feature-icon" aria-hidden="true">
            <Crown size={22} />
          </span>
          <h2>Avantages premium</h2>
          <p className="text-muted">
            Salons plus configurables, statistiques enrichies, badges de profil et futures options de tournoi.
          </p>
        </Card>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Comparatif</p>
            <h2 className="section-title">Gratuit vs Premium.</h2>
          </div>
          <Badge tone="mint">
            <ShieldCheck aria-hidden="true" size={16} />
            Pas de fausse caisse
          </Badge>
        </div>
        <div className="stack">
          {rows.map(([feature, free, premium]) => (
            <Card className="leaderboard-row" key={feature}>
              <span className="rank">
                <Sparkles size={18} />
              </span>
              <div>
                <strong>{feature}</strong>
                <p className="text-muted">Gratuit : {free}</p>
              </div>
              <Badge tone="rose">{premium}</Badge>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
