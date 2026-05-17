import type { ReactNode } from "react";
import { Music2 } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function EmptyState({ action, message, title }: { action?: ReactNode; message: string; title: string }) {
  return (
    <Card className="empty-state">
      <BadgeIcon />
      <div>
        <h3>{title}</h3>
        <p className="text-muted">{message}</p>
      </div>
      {action}
    </Card>
  );
}

function BadgeIcon() {
  return (
    <span className="artist-art" aria-hidden="true">
      <Music2 size={28} />
    </span>
  );
}
