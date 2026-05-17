"use client";

import Link from "next/link";
import { CheckCircle2, Copy, Crown, Info, Lock, Play, Plus, RefreshCw, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ToastStack, type ToastItem } from "@/components/ui/Toast";

type Player = {
  host?: boolean;
  name: string;
  ready: boolean;
  score: number;
};

type PublicRoom = {
  artist: string;
  code: string;
  image?: string;
  players: number;
  private?: boolean;
  status: "Lobby" | "Manche 1/10" | "Manche 4/10" | "Terminée";
};

function createRoomCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

const publicRooms: PublicRoom[] = [
  {
    artist: "Travis Scott",
    code: "AZU0D0",
    image: "https://cdn-images.dzcdn.net/images/artist/04a7c21d8d76374d395a140321b55dfb/1000x1000-000000-80-0-0.jpg",
    players: 3,
    status: "Lobby"
  },
  { artist: "En attente du mode", code: "QJHUCE", players: 2, status: "Lobby" },
  {
    artist: "Ninho",
    code: "R8K2Q1",
    image: "https://cdn-images.dzcdn.net/images/artist/7601c5c0e2bd16cb585898316fd0dfec/1000x1000-000000-80-0-0.jpg",
    players: 2,
    private: true,
    status: "Manche 4/10"
  },
  {
    artist: "GIMS",
    code: "VQ92AN",
    image: "https://cdn-images.dzcdn.net/images/artist/ba02785ee0a58180ca0e8dd37190d107/1000x1000-000000-80-0-0.jpg",
    players: 1,
    private: true,
    status: "Lobby"
  },
  {
    artist: "Bad Bunny",
    code: "BDNY01",
    image: "https://cdn-images.dzcdn.net/images/artist/7e4463d1e6b8d9cc98e91cf701376675/1000x1000-000000-80-0-0.jpg",
    players: 1,
    status: "Terminée"
  },
  { artist: "En attente du mode", code: "N8M4Z0", players: 1, private: true, status: "Lobby" }
];

const avatarTones = ["avatar-rose", "avatar-violet", "avatar-gold", "avatar-blue"];

function RoomCard({ room }: { room: PublicRoom }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Card className="public-room-card">
      <div className="room-main">
        <div className="room-cover">
          {room.image && !imageFailed ? (
            <img alt="" decoding="async" loading="lazy" onError={() => setImageFailed(true)} src={room.image} />
          ) : (
            <span>{room.artist.slice(0, 1)}</span>
          )}
        </div>
        <div>
          <strong>{room.artist}</strong>
          <p className="text-muted">
            {room.private ? (
              <>
                <Lock aria-hidden="true" size={12} /> Privé
              </>
            ) : (
              room.code
            )}
          </p>
        </div>
        <Badge tone={room.status === "Terminée" ? "default" : room.status === "Lobby" ? "blue" : "rose"}>{room.status}</Badge>
      </div>
      <div className="room-footer">
        <div className="room-avatars" aria-label={`${room.players} joueurs sur 5`}>
          {Array.from({ length: 5 }).map((_, index) => (
            <span className={index < room.players ? avatarTones[index % avatarTones.length] : "avatar-empty"} key={index}>
              {index >= room.players ? "+" : ""}
            </span>
          ))}
        </div>
        <span className="text-muted">{room.players}/5</span>
      </div>
    </Card>
  );
}

export function MultiplayerPage({ variant = "overview" }: { variant?: "overview" | "create" | "lobby" }) {
  const [roomCode, setRoomCode] = useState("MELO01");
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const players = useMemo<Player[]>(
    () => [
      { host: true, name: "Hôte local", ready: true, score: 0 },
      { name: "Slot invité", ready: variant === "lobby", score: 0 },
      { name: "Slot invité", ready: false, score: 0 }
    ],
    [variant]
  );

  useEffect(() => {
    setRoomCode(createRoomCode());
  }, []);

  const notify = (message: string) => {
    const toast = { id: crypto.randomUUID(), message, tone: "success" as const };
    setToasts((items) => [toast, ...items].slice(0, 2));
    window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== toast.id)), 2200);
  };

  const copyCode = async () => {
    await navigator.clipboard?.writeText(roomCode);
    notify("Code copié");
  };

  return (
    <div className="container page-shell multiplayer-page">
      <section className="multi-hero">
        <div className="cluster">
          <Badge tone="blue">Multijoueur</Badge>
          <Badge tone="rose">Bêta non connectée</Badge>
        </div>
        <h1 className="page-title">Salons MeloClash</h1>
        <p className="lede">
          Le backend temps réel n'est pas encore branché. Cette page est une prévisualisation produit : elle montre le
          futur flow de salon sans simuler de vrais joueurs live.
        </p>
      </section>

      <Card className="beta-disclosure-card">
        <span className="premium-crown" aria-hidden="true">
          <Info size={18} />
        </span>
        <div>
          <strong>Mode multijoueur en bêta</strong>
          <p>
            Les codes, slots et salons ci-dessous servent à valider l'interface. Aucune connexion temps réel n'est lancée
            depuis cette page pour le moment.
          </p>
        </div>
      </Card>

      <Card className="premium-strip multi-premium">
        <span className="premium-crown" aria-hidden="true">
          <Crown size={18} />
        </span>
        <div>
          <strong>Passer Premium</strong>
          <p>Salle boostée, 10 joueurs et équipes quand le backend sera prêt.</p>
        </div>
        <Link className="btn btn-secondary" href="/fr/premium">
          Voir
        </Link>
      </Card>

      <section className="join-strip">
        <label className="input-shell">
          <input className="input" placeholder="EX : ABC123" />
        </label>
        <Button disabled variant="secondary">
          Rejoindre bientôt
        </Button>
      </section>

      <Button fullWidth onClick={() => setRoomCode(createRoomCode())}>
        <Plus aria-hidden="true" size={18} />
        Générer un aperçu de salon
      </Button>

      <section className="section">
        <div className="section-heading">
          <div className="cluster">
            <Badge tone="mint">Exemples de salons</Badge>
            <Badge>{publicRooms.length} aperçus</Badge>
          </div>
          <Button onClick={() => notify("Liste actualisée")} variant="ghost">
            <RefreshCw aria-hidden="true" size={16} />
            Rafraîchir l'aperçu
          </Button>
        </div>
        <div className="public-room-grid">
          {publicRooms.map((room) => (
            <RoomCard key={room.code} room={room} />
          ))}
        </div>
      </section>

      <section className="results-grid">
        <Card className="stack">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Lobby de prévisualisation</p>
              <h2>{roomCode}</h2>
            </div>
            <Button aria-label="Copier le code du salon" onClick={copyCode} variant="secondary">
              <Copy aria-hidden="true" size={18} />
              Copier
            </Button>
          </div>
          {players.map((player, index) => (
            <div className="leaderboard-row" key={`${player.name}-${index}`}>
              <span className="rank">{player.host ? <Crown size={18} /> : <Users size={18} />}</span>
              <div>
                <strong>{player.name}</strong>
                <p className="text-muted">{player.host ? "Hôte local fictif" : "Slot d'interface réservé"}</p>
              </div>
              <Badge tone={player.ready ? "mint" : "blue"}>
                {player.ready ? <CheckCircle2 aria-hidden="true" size={15} /> : null}
                {player.ready ? "Prêt" : "Pas prêt"}
              </Badge>
            </div>
          ))}
        </Card>

        <Card className="stack">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Lancement réel</p>
              <h2>En attente du backend</h2>
            </div>
            <Badge tone="rose">En attente</Badge>
          </div>
          <p className="text-muted">
            Le salon est visuel tant qu'aucun backend temps réel n'est branché. Les routes restent prêtes pour la suite.
          </p>
          <Button disabled>
            <Play aria-hidden="true" size={18} />
            Lancement bientôt
          </Button>
        </Card>
      </section>
      <ToastStack items={toasts} />
    </div>
  );
}
