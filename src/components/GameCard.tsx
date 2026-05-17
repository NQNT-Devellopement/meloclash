import Link from "next/link";
import { ArrowRight, Gamepad2 } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

export function GameCard({ body, href, icon, title }: { body: string; href: string; icon?: ReactNode; title: string }) {
  return (
    <Card className="game-card">
      <div className="game-card-head">
        <span className="feature-icon" aria-hidden="true">
          {icon ?? <Gamepad2 size={22} />}
        </span>
        <h3>{title}</h3>
      </div>
      <div>
        <p className="text-muted">{body}</p>
      </div>
      <Link className="btn btn-secondary" href={href}>
        Ouvrir
        <ArrowRight aria-hidden="true" size={18} />
      </Link>
    </Card>
  );
}
