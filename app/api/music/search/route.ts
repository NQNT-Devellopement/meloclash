import { NextResponse } from "next/server";
import { MusicProviderError, serverSearchTracks } from "@/server/musicProviders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query) {
    return NextResponse.json({ code: "EMPTY_RESULT", message: "Requete de recherche manquante." }, { status: 400 });
  }

  try {
    const data = await serverSearchTracks(query);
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
