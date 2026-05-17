"use client";

import { Search, X } from "lucide-react";
import type { ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function SearchBar({
  onChange,
  onClear,
  placeholder = "Rechercher un artiste ou un titre",
  value
}: {
  onChange: (value: string) => void;
  onClear?: () => void;
  placeholder?: string;
  value: string;
}) {
  return (
    <div className="cluster" role="search">
      <div style={{ flex: "1 1 320px" }}>
        <Input
          aria-label={placeholder}
          icon={<Search aria-hidden="true" color="var(--soft)" size={20} />}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
          placeholder={placeholder}
          type="search"
          value={value}
        />
      </div>
      {value ? (
        <Button aria-label="Effacer la recherche" onClick={onClear} variant="secondary">
          <X aria-hidden="true" size={18} />
          Effacer
        </Button>
      ) : null}
    </div>
  );
}
