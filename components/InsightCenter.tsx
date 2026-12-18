import { Activity, AlertTriangle, TrendingDown, TrendingUp } from "lucide-react";
import type { InsightsResponse } from "@/lib/api";

export default function InsightCenter({ data }: { data: InsightsResponse | null }) {
  const alerts = data?.alerts ?? [];
  return <div className="rounded-2xl border border-white/[0.08] bg-[#11141b] p-5 sm:p-6">
    <div className="mb-4 flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold text-white">Señales sobre ventas reales</h3><p className="mt-1 text-[11px] text-slate-500">Detección estadística basada en reglas, no otro motor de pronóstico.</p></div><Activity className="h-4 w-4 text-red-400" /></div>
    {!alerts.length ? <p className="rounded-xl border border-dashed border-white/10 p-5 text-xs leading-6 text-slate-500">{!data ? "No se pudieron consultar las señales analíticas. Verifica que el backend esté actualizado y disponible." : data.reason || "No se detectaron alertas con los umbrales actuales. Las señales se actualizarán al cargar datos nuevos."}</p> :
      <div className="space-y-3">{alerts.map((alert) => <article key={alert.id} className="flex gap-3 rounded-xl border border-white/[0.07] bg-[#0c0f14] p-4">
        <div className={"mt-0.5 rounded-lg p-2 " + (alert.severity === "high" ? "bg-rose-500/10 text-rose-300" : "bg-amber-400/10 text-amber-200")}>
          {alert.type === "anomaly" ? <AlertTriangle className="h-4 w-4" /> : alert.value_pct != null && alert.value_pct < 0 ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
        </div>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h4 className="text-xs font-semibold text-white">{alert.title}</h4><span className="text-[9px] uppercase tracking-wider text-slate-500">{alert.severity === "high" ? "Alta" : "Media"}</span></div><p className="mt-1 text-[11px] leading-5 text-slate-400">{alert.description}</p><div className="mt-2 flex gap-3 text-[10px] text-slate-500"><span>{alert.date}</span>{alert.value_pct != null && <span>{alert.value_pct > 0 ? "+" : ""}{alert.value_pct}%</span>}</div></div>
      </article>)}</div>}
  </div>;
}
