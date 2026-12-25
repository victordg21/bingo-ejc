import { respondWithUpdate } from "@/lib/game-route";

export const runtime = "nodejs";

export async function POST() {
  return respondWithUpdate(() => []);
}
