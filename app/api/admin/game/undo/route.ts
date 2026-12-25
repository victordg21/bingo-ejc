import { respondWithUpdate } from "@/lib/game-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Next caches fetch() by default, which would freeze the game at an old state.
export const fetchCache = "force-no-store";

export async function POST() {
  return respondWithUpdate((called) => (called.length ? called.slice(0, -1) : called));
}
