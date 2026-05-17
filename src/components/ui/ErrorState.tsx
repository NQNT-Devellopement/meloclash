import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";

export function ErrorState({ action, message, title }: { action?: ReactNode; message: string; title: string }) {
  return (
    <Card className="error-state">
      <span className="artist-art" aria-hidden="true">
        <AlertTriangle size={28} />
      </span>
      <div>
        <h3>{title}</h3>
        <p className="text-muted">{message}</p>
      </div>
      {action}
    </Card>
  );
}
