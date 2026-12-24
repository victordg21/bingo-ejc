import Link from "next/link";
import participants from "@/data/natal.json";
import { formatCardCode } from "@/lib/access-code";

export const metadata = {
  title: "Bingo de Natal em Formosa",
  description: "Toque no seu nome para acompanhar sua cartela ao vivo",
  robots: { index: false, follow: false },
};

export default function NatalPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="max-w-xl mx-auto">
        <header className="text-center mb-6">
          <div className="text-5xl" aria-hidden>
            🎄
          </div>
          <h1 className="text-3xl font-bold tracking-tight mt-2">Natal em Formosa</h1>
          <p className="text-sm text-slate-600 mt-1">
            Toque no seu nome para acompanhar sua cartela
          </p>
        </header>

        <ul className="grid grid-cols-2 gap-2.5">
          {participants.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/natal/${p.slug}`}
                className="block h-full rounded-xl bg-white border border-slate-200 shadow-sm px-4 py-3.5 hover:border-emerald-500 active:bg-emerald-50 transition"
              >
                <div className="text-lg font-bold text-slate-900">{p.name}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Cartela{" "}
                  <span className="font-mono font-semibold">#{formatCardCode(p.card)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
