import { respondWithUpdate } from "@/lib/game-route";

export const runtime = "nodejs";

export async function POST() {
  return respondWithUpdate((called) => (called.length ? called.slice(0, -1) : called));
}
