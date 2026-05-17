"use client";

import Link from "next/link";
import { Eye, Heart, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { slugify } from "@/data/site";
import { getArtistProfile } from "@/services/musicApi";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { readCachedArtistImage, writeCachedArtistImage } from "@/utils/artistImages";
import { toggleFavoriteArtist, isFavoriteArtist } from "@/utils/gameStorage";

type ArtistCardProps = {
  genre?: string;
  imageUrl?: string;
  name: string;
  tracksAvailable?: number;
};

export function ArtistCard({ genre, imageUrl, name, tracksAvailable }: ArtistCardProps) {
  const slug = slugify(name);
  const [favorite, setFavorite] = useState(false);
  const [resolvedImageUrl, setResolvedImageUrl] = useState(imageUrl ?? "");
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setFavorite(isFavoriteArtist(name));
  }, [name]);

  useEffect(() => {
    const cachedImage = readCachedArtistImage(name);
    const initialImage = imageUrl || cachedImage;
    setResolvedImageUrl(initialImage);
    setImageFailed(false);

    if (imageUrl) {
      writeCachedArtistImage(name, imageUrl);
    }

    if (initialImage) {
      return;
    }

    const controller = new AbortController();

    getArtistProfile(name, { signal: controller.signal })
      .then((profile) => {
        if (controller.signal.aborted) {
          return;
        }

        if (profile.imageUrl) {
          writeCachedArtistImage(name, profile.imageUrl);
          setResolvedImageUrl(profile.imageUrl);
        }
      })
      .catch(() => undefined);

    return () => controller.abort();
  }, [imageUrl, name]);

  return (
    <Card className="artist-card">
      <div className="artist-card-main">
        {resolvedImageUrl && !imageFailed ? (
          <div className="artist-art artist-photo" aria-hidden="true">
            <img
              alt=""
              decoding="async"
              loading="eager"
              onError={() => setImageFailed(true)}
              src={resolvedImageUrl}
            />
          </div>
        ) : (
          <div className="artist-art" aria-hidden="true">
            {name.slice(0, 1).toUpperCase()}
          </div>
        )}
        <div>
          <h3>{name}</h3>
          <p className="text-muted">{genre ?? "Blind test artiste"}</p>
        </div>
      </div>
      <div className="cluster">
        {tracksAvailable ? <Badge tone="mint">{tracksAvailable} previews</Badge> : <Badge>Artiste</Badge>}
        {favorite ? <Badge tone="rose">Favori</Badge> : null}
      </div>
      <div className="cluster">
        <Link className="btn btn-primary" href={`/fr/jeu?artist=${encodeURIComponent(name)}`}>
          <Play aria-hidden="true" size={18} />
          Jouer
        </Link>
        <Link className="btn btn-secondary" href={`/blind-test-artiste/${slug}`}>
          <Eye aria-hidden="true" size={18} />
          Voir
        </Link>
        <button
          aria-label={favorite ? `Retirer ${name} des favoris` : `Ajouter ${name} aux favoris`}
          className="icon-button"
          onClick={() => {
            toggleFavoriteArtist(name);
            setFavorite(isFavoriteArtist(name));
          }}
          type="button"
        >
          <Heart aria-hidden="true" fill={favorite ? "currentColor" : "none"} size={18} />
        </button>
      </div>
    </Card>
  );
}
