import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  Clock3,
  Crown,
  Flame,
  Gamepad2,
  Headphones,
  ListMusic,
  Radio,
  Search,
  ShieldCheck,
  Trophy,
  Users
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { gameModes, popularGenres, seoFaq } from "@/data/site";
import { HomeLiveDemo } from "@/features/home/HomeLiveDemo";
import { RandomArtistShowcase } from "@/features/search/RandomArtistShowcase";

const quickStartModes = [
  {
    body: "10 questions, score équilibré, reveal complet en fin de manche.",
    href: "/fr/jeu?mode=quick",
    icon: <Gamepad2 size={21} />,
    meta: "Classique",
    title: "Partie rapide"
  },
  {
    body: "Trois vies, une tension plus nette et un vrai enjeu à chaque réponse.",
    href: "/fr/jeu?mode=survival",
    icon: <ShieldCheck size={21} />,
    meta: "3 vies",
    title: "Survie"
  },
  {
    body: "Temps global limité, bonus vitesse et rythme plus nerveux.",
    href: "/fr/jeu?mode=chrono",
    icon: <Clock3 size={21} />,
    meta: "90 sec",
    title: "Chrono"
  }
];

const playFlow = [
  {
    body: "Choisissez un artiste, un genre ou laissez MeloClash piocher dans les charts.",
    href: "/fr/artistes",
    icon: <Search size={20} />,
    step: "01",
    title: "Ciblez"
  },
  {
    body: "Le lecteur masque le titre et l'artiste pendant la question. Vous entendez seulement la preview.",
    href: "/fr/jeu?mode=quick",
    icon: <Headphones size={20} />,
    step: "02",
    title: "Écoutez"
  },
  {
    body: "Répondez vite, gardez le combo, puis analysez vos erreurs dans les résultats.",
    href: "/fr/resultats",
    icon: <Trophy size={20} />,
    step: "03",
    title: "Scorez"
  }
];

const productCards = [
  {
    body: "Scores locaux par mode, artiste et genre, avec historique des dernières parties.",
    href: "/fr/classement",
    icon: <Trophy size={22} />,
    label: "Classement",
    title: "Suivez vos meilleurs runs."
  },
  {
    body: "Interface de salons prête pour le backend temps réel, sans faux live trompeur.",
    href: "/fr/multijoueur",
    icon: <Users size={22} />,
    label: "Multijoueur",
    title: "Préparez vos parties entre amis."
  },
  {
    body: "Comparatif clair Gratuit vs Premium, sans paiement inventé tant que le backend n'existe pas.",
    href: "/fr/premium",
    icon: <Crown size={22} />,
    label: "Premium",
    title: "Une base prête à évoluer."
  }
];

const identitySignals = [
  {
    label: "Clash Meter",
    value: "score + combo + vitesse",
    detail: "Le score explique ce qui rapporte vraiment des points."
  },
  {
    label: "Reveal propre",
    value: "cover, album, source",
    detail: "Le morceau reste masqué pendant la question puis se dévoile après la réponse."
  },
  {
    label: "Catalogue vivant",
    value: "previews légales",
    detail: "Deezer en priorité, iTunes en secours, sans stocker de titre complet."
  }
];

export function HomePage() {
  return (
    <div className="home-v2">
      <section className="home-hero">
        <div className="container home-hero-shell">
          <div className="home-hero-copy">
            <div className="cluster hero-proof">
              <Badge tone="mint">Previews légales 30s</Badge>
              <Badge tone="blue">Deezer / iTunes</Badge>
              <Badge>Score local</Badge>
            </div>
            <div className="stack">
              <p className="eyebrow">Blind test musical en ligne</p>
              <h1 className="home-hero-title">Le blind test qui joue comme une vraie partie.</h1>
              <p className="home-hero-text">
                Choisissez un artiste, un genre ou un mode rapide. MeloClash récupère des previews officielles,
                génère les mauvaises réponses avec l'API, puis transforme chaque extrait en duel de réflexes.
              </p>
            </div>
            <div className="hero-actions">
              <Link className="btn btn-primary" href="/fr/jeu?mode=quick">
                <Gamepad2 aria-hidden="true" size={18} />
                Lancer un blind test
              </Link>
              <Link className="btn btn-secondary" href="/fr/multijoueur/creer">
                <Users aria-hidden="true" size={18} />
                Créer une partie entre amis
              </Link>
            </div>
            <div className="home-signal-row" aria-label="Points clés MeloClash">
              <span>
                <AudioLines aria-hidden="true" size={17} />
                Source légale
              </span>
              <span>
                <Flame aria-hidden="true" size={17} />
                Combo et vitesse
              </span>
              <span>
                <Radio aria-hidden="true" size={17} />
                Aucun titre complet
              </span>
            </div>
          </div>

          <div className="home-demo-column">
            <HomeLiveDemo />
          </div>
        </div>
      </section>

      <div className="container home-content">
        <section className="home-identity-rail" aria-label="Signature MeloClash">
          {identitySignals.map((signal) => (
            <div className="home-identity-item" key={signal.label}>
              <span>{signal.label}</span>
              <strong>{signal.value}</strong>
              <p>{signal.detail}</p>
            </div>
          ))}
        </section>

        <section className="home-section home-start-section">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">Démarrage rapide</p>
              <h2>Entrez dans une partie sans friction.</h2>
            </div>
            <Link className="btn btn-primary" href="/fr/jeu?mode=quick">
              Jouer maintenant
            </Link>
          </div>
          <div className="home-mode-board">
            {quickStartModes.map((mode) => (
              <Link className="home-mode-tile" href={mode.href} key={mode.href}>
                <span className="home-mode-icon" aria-hidden="true">
                  {mode.icon}
                </span>
                <span>
                  <small>{mode.meta}</small>
                  <strong>{mode.title}</strong>
                  <em>{mode.body}</em>
                </span>
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
            ))}
          </div>
        </section>

        <section className="home-section home-flow-section" id="comment-ca-marche">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">Comment ça marche</p>
              <h2>Un flow clair, pensé pour rejouer.</h2>
            </div>
            <p>
              Les questions, propositions, covers et previews viennent d'une source musicale légale. L'interface masque
              les infos sensibles jusqu'à la révélation.
            </p>
          </div>
          <div className="home-flow-grid">
            {playFlow.map((item) => (
              <Link className="home-flow-card" href={item.href} key={item.step}>
                <span>{item.step}</span>
                <div>
                  <i aria-hidden="true">{item.icon}</i>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="home-section home-modes-section">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">Modes de jeu</p>
              <h2>Des règles qui changent vraiment la partie.</h2>
            </div>
            <Link className="btn btn-secondary" href="/fr/multijoueur">
              Voir le multijoueur
            </Link>
          </div>
          <div className="home-rule-grid">
            {gameModes.slice(0, 6).map((mode, index) => (
              <Link className="home-rule-card" href={mode.href} key={mode.mode}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{mode.title}</strong>
                <p>{mode.body}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="home-section home-catalog-section">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">Catalogue vivant</p>
              <h2>Artistes et genres se renouvellent.</h2>
            </div>
            <Link className="btn btn-secondary" href="/fr/artistes">
              Tous les artistes
            </Link>
          </div>
          <div className="home-catalog-grid">
            <RandomArtistShowcase
              limit={6}
              subtitle="Sélection aléatoire issue des charts par genre, avec fallback stable si l'API ralentit."
            />
            <Card className="home-genre-panel">
              <div className="home-panel-title">
                <div>
                  <p className="eyebrow">Genres populaires</p>
                  <h3>Changez d'ambiance.</h3>
                </div>
                <Link className="btn btn-secondary" href="/fr/genres">
                  Explorer
                </Link>
              </div>
              <div className="home-genre-list">
                {popularGenres.map((genre) => (
                  <Link href={`/fr/genre/${genre.slug}`} key={genre.slug}>
                    <span>
                      <ListMusic aria-hidden="true" size={17} />
                      <strong>{genre.name}</strong>
                    </span>
                    <em>{genre.tone}</em>
                  </Link>
                ))}
              </div>
            </Card>
          </div>
        </section>

        <section className="home-section">
          <div className="home-product-grid">
            {productCards.map((card) => (
              <Link className="home-product-card" href={card.href} key={card.label}>
                <span className="home-mode-icon" aria-hidden="true">
                  {card.icon}
                </span>
                <small>{card.label}</small>
                <strong>{card.title}</strong>
                <p>{card.body}</p>
                <span className="home-card-link">
                  Ouvrir
                  <ArrowRight aria-hidden="true" size={16} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="home-section home-seo-section">
          <div className="home-section-head">
            <div>
              <p className="eyebrow">FAQ SEO</p>
              <h2>Questions fréquentes.</h2>
            </div>
            <Badge tone="mint">
              <ShieldCheck aria-hidden="true" size={16} />
              Previews légales
            </Badge>
          </div>
          <div className="home-faq-grid">
            {seoFaq.map((item) => (
              <Card className="home-faq-card" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </Card>
            ))}
          </div>
        </section>
      </div>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: seoFaq.map((item) => ({
              "@type": "Question",
              acceptedAnswer: {
                "@type": "Answer",
                text: item.answer
              },
              name: item.question
            }))
          })
        }}
        type="application/ld+json"
      />
    </div>
  );
}
