"use client";

import Link from "next/link";
import { Mail, UserRound } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [saved, setSaved] = useState(false);

  const submit = () => {
    window.localStorage.setItem("meloclash:profile", JSON.stringify({ email, name: name || "Joueur" }));
    setSaved(true);
  };

  return (
    <div className="container page-shell">
      <section className="grid-two">
        <div className="stack">
          <Badge tone="mint">{mode === "login" ? "Connexion" : "Inscription"}</Badge>
          <h1 className="page-title">{mode === "login" ? "Reprenez votre session." : "Créez votre profil joueur."}</h1>
          <p className="lede">
            Cette interface garde la route disponible et prépare l'authentification. Sans backend connecté, le profil est
            stocké localement dans le navigateur.
          </p>
        </div>
        <Card className="stack">
          <Input
            icon={<UserRound aria-hidden="true" color="var(--soft)" size={20} />}
            onChange={(event) => setName(event.target.value)}
            placeholder="Pseudo"
            value={name}
          />
          <Input
            icon={<Mail aria-hidden="true" color="var(--soft)" size={20} />}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            type="email"
            value={email}
          />
          <Button disabled={!email.trim()} onClick={submit}>
            {mode === "login" ? "Se connecter" : "Créer le profil"}
          </Button>
          {saved ? <Badge tone="mint">Profil local sauvegardé</Badge> : null}
          <p className="text-muted">
            {mode === "login" ? "Pas encore de profil ?" : "Déjà un profil ?"}{" "}
            <Link href={mode === "login" ? "/fr/register" : "/fr/login"}>
              {mode === "login" ? "Créer un compte" : "Se connecter"}
            </Link>
          </p>
        </Card>
      </section>
    </div>
  );
}
