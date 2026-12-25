import { invalidNumber, readNumber, respondWithUpdate } from "@/lib/game-route";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const n = await readNumber(req);
  if (n === null) return invalidNumber();
  return respondWithUpdate((called) =>
    called.includes(n) ? called.filter((x) => x !== n) : [...called, n],
  );
}
