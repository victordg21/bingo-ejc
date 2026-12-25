import "server-only";
import { get, put } from "@vercel/blob";

// The whole game is one small JSON file in the project's private Blob store.
// `rev` only ever grows, so clients can discard responses older than what they show.
export type GameState = { rev: number; called_numbers: number[] };

const PATH = "game-state.json";
const EMPTY: GameState = { rev: 0, called_numbers: [] };
const MAX_ATTEMPTS = 6;

// Local development has no Blob store: keep the game in memory there.
const useMemory = !process.env.VERCEL;
const memory = globalThis as typeof globalThis & { __bingoState?: GameState };

async function read(): Promise<{ state: GameState; etag: string | null }> {
  if (useMemory) return { state: memory.__bingoState ?? EMPTY, etag: null };
  const res = await get(PATH, { access: "private", useCache: false });
  if (!res || res.statusCode !== 200) return { state: EMPTY, etag: null };
  const state = (await new Response(res.stream).json()) as GameState;
  // Conditional writes need the strong form of the ETag.
  return { state, etag: res.blob.etag.replace(/^W\//, "") };
}

export async function readGameState(): Promise<GameState> {
  return (await read()).state;
}

/** Read-modify-write; retries if another request saved in between. */
export async function updateGameState(
  change: (called: number[]) => number[],
): Promise<GameState> {
  let lastError: unknown;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const { state, etag } = await read();
    const called_numbers = change(state.called_numbers);
    if (called_numbers === state.called_numbers) return state;
    const next: GameState = { rev: state.rev + 1, called_numbers };
    if (useMemory) {
      memory.__bingoState = next;
      return next;
    }
    try {
      await put(PATH, JSON.stringify(next), {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
        // First save: fail if the file appeared meanwhile. Later: only replace what we read.
        ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }),
      });
      return next;
    } catch (e) {
      lastError = e;
      await new Promise((r) => setTimeout(r, 80 * (attempt + 1)));
    }
  }
  throw lastError;
}
