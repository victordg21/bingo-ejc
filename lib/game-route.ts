import "server-only";
import { NextResponse } from "next/server";
import { updateGameState } from "./game-state";

/** Applies a change to the called numbers and answers with the new state. */
export async function respondWithUpdate(change: (called: number[]) => number[]) {
  try {
    return NextResponse.json(await updateGameState(change));
  } catch (e) {
    console.error("game state update failed", e);
    return NextResponse.json({ error: "Falha ao salvar o jogo" }, { status: 500 });
  }
}

/** Reads `{ n }` from the body; null unless it is an integer from 1 to 90. */
export async function readNumber(req: Request): Promise<number | null> {
  const body = await req.json().catch(() => null);
  const n = Number(body?.n);
  return Number.isInteger(n) && n >= 1 && n <= 90 ? n : null;
}

export function invalidNumber() {
  return NextResponse.json({ error: "Número fora de 1–90" }, { status: 400 });
}
