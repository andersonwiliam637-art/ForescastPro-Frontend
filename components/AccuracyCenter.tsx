import type { AccuracyResponse, AccuracyMetrics } from "@/lib/api";

const fmt = (value: number | null | undefined, suffix = "") =>
  value == null || !Number.isFinite(value)
    ? "—"
    : value.toLocaleString("es-GT", { maximumFractionDigits: 2 }) + suffix;

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="rounded-xl border border-white/[0.07] bg-[#0c0f14] p-4">
    <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
    <p className="mt-2 text-xl font-semibold tabular-nums text-white">{value}</p>
    <p className="mt-1 text-[10px] text-slate-500">{note}</p>
  </div>;
}

function MetricGroup({ title, metric, empty }: { title: string; metric: AccuracyMetrics | null; empty: string }) {
  return <div className="rounded-2xl border border-white/[0.07] bg-[#11141b] p-5">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <span className="text-[10px] text-slate-500">{metric?.points ?? 0} observaciones</span>
    </div>
    {metric && metric.points > 0 ? <div className="grid gap-3 sm:grid-cols-3">
      <Metric label="WAPE" value={fmt(metric.wape, "%")} note="Error ponderado · menor es mejor" />
      <Metric label="MAE" value={fmt(metric.mae)} note="Error absoluto medio" />
      <Metric label="Sesgo" value={fmt(metric.bias_pct, "%")} note="Positivo sobreestima; negativo subestima" />
    </div> : <p className="rounded-xl border border-dashed border-white/10 p-5 text-xs leading-6 text-slate-500">{empty}</p>}
    {metric?.folds ? <p className="mt-3 text-[10px] text-slate-500">{metric.folds} ventanas temporales · horizonte de validación {metric.horizon} días</p> : null}
  </div>;
}

export default function AccuracyCenter({ data }: { data: AccuracyResponse | null }) {
  if (!data) return <p className="rounded-xl border border-dashed border-white/10 p-5 text-xs leading-6 text-slate-500">No se pudieron consultar las métricas analíticas. Verifica que la API de ForecastRevelion esté actualizada y disponible.</p>;
  return <div className="space-y-4">
    <div className="grid gap-4 xl:grid-cols-2">
      <MetricGroup title="Backtesting temporal" metric={data?.validation ?? null}
        empty="Necesitamos al menos 21 días de historial para evaluar ventanas pasadas que no participaron en el ajuste del modelo." />
      <MetricGroup title="Rendimiento observado" metric={data?.realized ?? null}
        empty="Aún no hay fechas pronosticadas que también tengan ventas reales cargadas. La métrica aparecerá al actualizar el histórico." />
    </div>
    <p className="px-1 text-[10px] leading-5 text-slate-600">WAPE y MAE miden error fuera de muestra. El rendimiento observado compara instantáneas de pronóstico guardadas con ventas reales posteriores; no compara el modelo contra los mismos datos con los que fue entrenado.</p>
  </div>;
}
