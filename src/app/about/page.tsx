import Header from "@/components/Header";
import { getTrades } from "@/lib/capitoltrades";

export const metadata = { title: "Información" };
export const revalidate = 0;

export default async function AboutPage() {
  const { source, fetchedAt } = await getTrades({ pageSize: 1 });
  const live = source === "live";

  return (
    <div className="px-4">
      <Header title="Información" subtitle="Fuente de datos y app" />

      <section className="mt-3 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-200">
            Fuente de datos en vivo
          </p>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${
              live
                ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                : "bg-amber-500/15 text-amber-300 ring-amber-500/30"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                live ? "bg-emerald-400" : "bg-amber-400"
              }`}
            />
            {live ? "En línea" : "Modo demo"}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Los datos provienen del backend público de{" "}
          <span className="text-slate-200">capitoltrades.com</span>. Cuando esa
          fuente no responde, la app muestra un conjunto de datos de
          demostración para seguir siendo utilizable.
        </p>
        <p className="mt-2 text-[11px] text-slate-600">
          Última comprobación: {new Date(fetchedAt).toLocaleString("es-ES")}
        </p>
      </section>

      <section className="mt-3 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
        <p className="text-sm font-medium text-slate-200">
          Instalar como app
        </p>
        <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-400">
          <li>
            <span className="text-slate-300">iPhone (Safari):</span> Compartir →
            &quot;Añadir a pantalla de inicio&quot;.
          </li>
          <li>
            <span className="text-slate-300">Android (Chrome):</span> Menú ⋮ →
            &quot;Instalar aplicación&quot;.
          </li>
        </ul>
      </section>

      <section className="mt-3 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
        <p className="text-sm font-medium text-slate-200">API pública</p>
        <ul className="mt-2 space-y-1 font-mono text-xs text-emerald-300">
          <li>GET /api/trades</li>
          <li>GET /api/politicians</li>
          <li>GET /api/health</li>
        </ul>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
          Parámetros de /api/trades: page, pageSize, party, chamber, txType,
          ticker, politician, search.
        </p>
      </section>

      <p className="mt-4 px-1 text-center text-[11px] leading-relaxed text-slate-600">
        Datos de divulgación pública (STOCK Act). Solo con fines informativos;
        no constituye asesoramiento financiero.
      </p>
    </div>
  );
}
