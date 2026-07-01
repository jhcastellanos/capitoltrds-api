import Link from "next/link";
import Header from "@/components/Header";
import { getPoliticians } from "@/lib/capitoltrades";

export const metadata = { title: "Políticos" };
export const revalidate = 300;

export default async function PoliticiansPage() {
  const { politicians, source } = await getPoliticians();

  const list = [...politicians]
    .map((p) => ({ id: p.id, name: p.name }))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  return (
    <div className="px-4">
      <Header title="Políticos" subtitle={`${list.length} políticos`} />

      {source === "fallback" && (
        <div className="mt-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
          Datos de demostración: la fuente en vivo no está disponible ahora
          mismo.
        </div>
      )}

      <ul className="mt-3 divide-y divide-white/5 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60">
        {list.map((p) => (
          <li key={p.id}>
            <Link
              href={`/politicians/${p.id}`}
              className="flex items-center justify-between gap-2 px-4 py-3.5 text-sm font-medium text-slate-100 transition-colors active:bg-white/5"
            >
              <span className="truncate">{p.name}</span>
              <svg
                className="shrink-0 text-slate-600"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
