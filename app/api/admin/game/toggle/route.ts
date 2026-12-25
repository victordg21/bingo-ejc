import { invalidNumber, readNumber, respondWithUpdate } from "@/lib/game-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Next caches fetch() by default, which would freeze the game at an old state.
export const fetchCache = "force-no-store";

export async function POST(req: Request) {
  const n = await readNumber(req);
  if (n === null) return invalidNumber();
  return respondWithUpdate((called) =>
    called.includes(n) ? called.filter((x) => x !== n) : [...called, n],
  );
}
