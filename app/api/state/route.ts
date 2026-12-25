import { NextResponse } from "next/server";
import { readGameState } from "@/lib/game-state";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Next caches fetch() by default, which would freeze the game at an old state.
export const fetchCache = "force-no-store";

export async function GET() {
  try {
    // One second of CDN cache: everyone polling shares a single Blob read.
    return NextResponse.json(await readGameState(), {
      headers: { "Cache-Control": "public, max-age=0, s-maxage=1" },
    });
  } catch (e) {
    console.error("game state read failed", e);
    return NextResponse.json({ error: "Falha ao ler o jogo" }, { status: 500 });
  }
}
