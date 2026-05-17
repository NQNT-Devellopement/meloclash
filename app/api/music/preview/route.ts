import { NextResponse } from "next/server";
import { MusicProviderError, serverGetTrackPreview } from "@/server/musicProviders";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id")?.trim();

  if (!id) {
    return NextResponse.json({ code: "NO_PREVIEW", message: "Identifiant de titre manquant." }, { status: 400 });
  }

  try {
    const data = await serverGetTrackPreview(id);
    if (!data.tracks.length) {
      return NextResponse.json({ code: "NO_PREVIEW", message: "Aucune preview disponible pour ce titre." }, { status: 404 });
    }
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
