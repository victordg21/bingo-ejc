"use client";

import { useMemo, useState } from "react";
import type { Card, RankedCard } from "@/lib/types";
import { useGameState } from "@/lib/use-game-state";
import NumberCaller from "./NumberCaller";
import Ranking from "./Ranking";
import CardLookup from "./CardLookup";
import ResetGameModal from "./ResetGameModal";

const MIN_NUM = 1;
const MAX_NUM = 90;

type Props = {
  cards: Card[];
};

export default function AdminClient({ cards }: Props) {
  const { called, connected, loaded, mutate } = useGameState();
  const [showReset, setShowReset] = useState(false);

  const calledSet = useMemo(() => new Set(called), [called]);

  const ranked: RankedCard[] = useMemo(() => {
    const result: RankedCard[] = new Array(cards.length);
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      const missing: number[] = [];
      for (let j = 0; j < c.numbers.length; j++) {
        const n = c.numbers[j];
        if (!calledSet.has(n)) missing.push(n);
      }
      result[i] = { code: c.code, numbers: c.numbers, remaining: missing.length, missing };
    }
    result.sort((a, b) =>
      a.remaining !== b.remaining ? a.remaining - b.remaining : a.code.localeCompare(b.code),
    );
    return result;
  }, [cards, calledSet]);

  const winners = useMemo(() => ranked.filter((r) => r.remaining === 0), [ranked]);

  const addNumber = (n: number) => {
    if (!Number.isInteger(n) || n < MIN_NUM || n > MAX_NUM || calledSet.has(n)) return;
    mutate(
      (prev) => (prev.includes(n) ? prev : [...prev, n]),
      "/api/admin/game/call",
      { n },
    );
  };

  const toggleNumber = (n: number) => {
    if (!Number.isInteger(n) || n < MIN_NUM || n > MAX_NUM) return;
    mutate(
      (prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]),
      "/api/admin/game/toggle",
      { n },
    );
  };

  const undoLast = () => {
    mutate((prev) => prev.slice(0, -1), "/api/admin/game/undo");
  };

  const onResetRequest = () => setShowReset(true);
  const confirmReset = async () => {
    setShowReset(false);
    await mutate(() => [], "/api/admin/game/reset");
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-[1600px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/neves-logo.png"
              alt="Movimento Neves"
              className="w-10 h-10 shrink-0"
            />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Bingo do São João — Admin</h1>
              <p className="text-xs text-slate-500">
                {cards.length} cartelas · 15 números · 1–90
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              title={connected ? "Conectado" : "Conectando…"}
              className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                connected
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-700 border border-amber-200"
              }`}
            >
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  connected ? "bg-emerald-500" : "bg-amber-500 animate-pulse"
                }`}
              />
              {connected ? "AO VIVO" : "conectando"}
            </span>
            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2">
              <div className="text-[10px] uppercase tracking-wider text-emerald-700">
                Ganhadores
              </div>
              <div className="text-2xl font-bold text-emerald-700 leading-none">
                {winners.length}
              </div>
            </div>
            <div className="rounded-lg bg-slate-100 border border-slate-200 px-4 py-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-600">
                Chamados
              </div>
              <div className="text-2xl font-bold text-slate-800 leading-none">
                {called.length} / 90
              </div>
            </div>
            <button
              onClick={logout}
              className="text-xs px-3 py-1.5 rounded-md border border-slate-300 hover:bg-slate-50"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-6 grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-5">
          <NumberCaller
            called={called}
            calledSet={calledSet}
            onAdd={addNumber}
            onToggle={toggleNumber}
            onUndo={undoLast}
            onResetRequest={onResetRequest}
            min={MIN_NUM}
            max={MAX_NUM}
          />
        </section>

        <section className="lg:col-span-4">
          <Ranking ranked={ranked} winners={winners} />
        </section>

        <section className="lg:col-span-3">
          <CardLookup cards={cards} calledSet={calledSet} />
        </section>

      </main>

      <footer className="mx-auto max-w-[1600px] px-4 pb-8 text-xs text-slate-400">
        {loaded
          ? "Estado sincronizado em tempo real."
          : "Carregando estado do jogo…"}
      </footer>

      <ResetGameModal
        open={showReset}
        onConfirm={confirmReset}
        onCancel={() => setShowReset(false)}
      />
    </div>
  );
}
