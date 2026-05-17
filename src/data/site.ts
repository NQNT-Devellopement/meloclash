import type { GameDifficulty, GameMode } from "@/types/music";

export type PopularArtist = {
  name: string;
  slug: string;
  genre: string;
  imageUrl: string;
};

export type GenreEntry = {
  name: string;
  slug: string;
  deezerId: number;
  tone: string;
};

export const popularArtists: PopularArtist[] = [
  {
    name: "Aya Nakamura",
    slug: "aya-nakamura",
    genre: "Pop urbaine",
    imageUrl: "https://cdn-images.dzcdn.net/images/artist/c8bca3e6aed3da8de8cbe0edd91bc156/1000x1000-000000-80-0-0.jpg"
  },
  {
    name: "Ninho",
    slug: "ninho",
    genre: "Rap FR",
    imageUrl: "https://cdn-images.dzcdn.net/images/artist/7601c5c0e2bd16cb585898316fd0dfec/1000x1000-000000-80-0-0.jpg"
  },
  {
    name: "GIMS",
    slug: "gims",
    genre: "Pop rap",
    imageUrl: "https://cdn-images.dzcdn.net/images/artist/ba02785ee0a58180ca0e8dd37190d107/1000x1000-000000-80-0-0.jpg"
  },
  {
    name: "Stromae",
    slug: "stromae",
    genre: "Electro pop",
    imageUrl: "https://cdn-images.dzcdn.net/images/artist/3634186855460543a9476870a912a31a/1000x1000-000000-80-0-0.jpg"
  },
  {
    name: "Dua Lipa",
    slug: "dua-lipa",
    genre: "Pop",
    imageUrl: "https://cdn-images.dzcdn.net/images/artist/7375742a46dbebb6efc0ae362e18eb24/1000x1000-000000-80-0-0.jpg"
  },
  {
    name: "The Weeknd",
    slug: "the-weeknd",
    genre: "R&B pop",
    imageUrl: "https://cdn-images.dzcdn.net/images/artist/581693b4724a7fcfa754455101e13a44/1000x1000-000000-80-0-0.jpg"
  }
];

export const popularGenres: GenreEntry[] = [
  { name: "Pop", slug: "pop", deezerId: 132, tone: "Hits mondiaux et refrains instantanés" },
  { name: "Rap", slug: "rap", deezerId: 116, tone: "Classiques, trap, rap FR et US" },
  { name: "Rock", slug: "rock", deezerId: 152, tone: "Guitares, hymnes et riffs cultes" },
  { name: "Electro", slug: "electro", deezerId: 106, tone: "Clubs, festivals et drops lumineux" },
  { name: "R&B", slug: "rnb", deezerId: 165, tone: "Voix, grooves et productions soyeuses" },
  { name: "Dance", slug: "dance", deezerId: 113, tone: "Tempo rapide et blind tests explosifs" }
];

export const gameModes: { mode: GameMode; title: string; body: string; href: string }[] = [
  {
    mode: "quick",
    title: "Mode rapide",
    body: "Une partie lancée en quelques secondes avec des extraits populaires.",
    href: "/fr/jeu?mode=quick"
  },
  {
    mode: "artist",
    title: "Blind test artiste",
    body: "Choisissez un artiste et devinez ses titres le plus vite possible.",
    href: "/fr/artistes"
  },
  {
    mode: "genre",
    title: "Défi par genre",
    body: "Pop, rap, rock, électro : jouez une playlist générée dynamiquement.",
    href: "/fr/genres"
  },
  {
    mode: "decade",
    title: "Décennies",
    body: "Années 80, 90, 2000 ou 2010 avec une recherche API dédiée.",
    href: "/fr/jeu?decade=2010s"
  },
  {
    mode: "survival",
    title: "Survie",
    body: "Une erreur et la tension monte : gardez votre série le plus longtemps possible.",
    href: "/fr/jeu?mode=survival"
  },
  {
    mode: "chrono",
    title: "Chrono",
    body: "Une partie courte, pensée pour scorer vite avec bonus rapidité.",
    href: "/fr/jeu?mode=chrono"
  },
  {
    mode: "perfect",
    title: "Sans faute",
    body: "Objectif précision : le bonus perfect récompense les parties propres.",
    href: "/fr/jeu?mode=perfect"
  },
  {
    mode: "training",
    title: "Entraînement",
    body: "Feedback plus lisible pour apprendre les titres découverts.",
    href: "/fr/jeu?mode=training"
  }
];

export const difficultyOptions: {
  label: string;
  value: GameDifficulty;
  description: string;
  multiplier: number;
}[] = [
  {
    label: "Facile",
    value: "easy",
    description: "Réponses très différentes, idéal pour découvrir.",
    multiplier: 0.85
  },
  {
    label: "Moyen",
    value: "medium",
    description: "Équilibre entre artistes proches et titres variés.",
    multiplier: 1
  },
  {
    label: "Difficile",
    value: "hard",
    description: "Plus de titres du même artiste ou univers musical.",
    multiplier: 1.18
  },
  {
    label: "Expert",
    value: "expert",
    description: "Réponses volontairement proches pour fans attentifs.",
    multiplier: 1.35
  }
];

export const seoFaq = [
  {
    question: "MeloClash est-il gratuit ?",
    answer:
      "Oui, MeloClash permet de lancer des blind tests musicaux gratuits avec des extraits audio courts issus d'API publiques et légales."
  },
  {
    question: "Les musiques sont-elles téléchargées ?",
    answer:
      "Non. MeloClash utilise uniquement des previews audio de 30 secondes fournies par Deezer ou iTunes et ne stocke jamais les titres complets."
  },
  {
    question: "Peut-on jouer entre amis ?",
    answer:
      "Le mode multijoueur propose une interface de salon avec code d'invitation, statut des joueurs et classement de partie."
  },
  {
    question: "Comment sont générées les mauvaises réponses ?",
    answer:
      "Les propositions incorrectes viennent d'autres titres récupérés via les API musicales, afin d'éviter les réponses inventées."
  }
];

export function artistNameFromSlug(slug: string) {
  return decodeURIComponent(slug)
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
