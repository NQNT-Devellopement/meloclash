import { NextResponse } from "next/server";
import { MusicProviderError, serverSearchArtistTracks } from "@/server/musicProviders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const artist = searchParams.get("artist")?.trim();

  if (!artist) {
    return NextResponse.json({ code: "EMPTY_RESULT", message: "Nom d'artiste manquant." }, { status: 400 });
  }

  try {
    const data = await serverSearchArtistTracks(artist);
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800"
      }
    });
  } catch (error) {
    const providerError = error instanceof MusicProviderError ? error : null;
    return NextResponse.json(
      {
        code: providerError?.code ?? "API_UNAVAILABLE",
        message: providerError?.message ?? "Le service musical est momentanement indisponible."
      },
      { status: providerError?.status ?? 503 }
    );
  }
}
