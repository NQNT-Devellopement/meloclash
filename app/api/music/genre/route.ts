import { NextResponse } from "next/server";
import { MusicProviderError, serverGetRandomTracksByGenre } from "@/server/musicProviders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const genre = searchParams.get("genre")?.trim();

  if (!genre) {
    return NextResponse.json({ code: "EMPTY_RESULT", message: "Genre musical manquant." }, { status: 400 });
  }

  try {
    const data = await serverGetRandomTracksByGenre(genre);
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
