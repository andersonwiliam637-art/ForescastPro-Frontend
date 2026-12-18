"use client";

import { useMemo, useState } from "react";
import type { PredictPoint } from "@/lib/api";

const money = (value: number) => value.toLocaleString("es-GT", { maximumFractionDigits: 0 });

export default function ScenarioSimulator({ data }: { data: PredictPoint[] }) {
  const [adjustment, setAdjustment] = useState(0);
  const scenarios = useMemo(() => {
    const base = data.reduce((sum, point) => sum + point.yhat, 0);
    return [
      { name: "Conservador", rate: -10, total: base * .9 },
      { name: "Base Holt-Winters", rate: 0, total: base },
      { name: "Optimista", rate: 10, total: base * 1.1 },
    ];
  }, [data]);
  const adjusted = scenarios[1]?.total * (1 + adjustment / 100);

  if (!data.length) return <p className="rounded-xl border border-dashed border-white/10 p-6 text-xs text-slate-500">Genera un pronóstico para construir escenarios sobre sus resultados.</p>;

  return <div className="rounded-2xl border border-white/[0.08] bg-[#11141b] p-5 sm:p-6">
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div><h3 className="text-sm font-semibold text-white">Simulador de supuestos</h3><p className="mt-1 text-[11px] text-slate-500">Totales del horizonte de {data.length} días usando la misma proyección Holt-Winters.</p></div>
      <span className="rounded-full border border-amber-400/20 bg-amber-400/[0.06] px-3 py-1 text-[10px] text-amber-200">No es otro modelo predictivo</span>
    </div>
    <div className="grid gap-3 md:grid-cols-3">
      {scenarios.map((item) => <div key={item.name} className="rounded-xl border border-white/[0.07] bg-[#0c0f14] p-4">
        <p className="text-[10px] uppercase tracking-wider text-slate-500">{item.name}</p>
        <p className="mt-2 text-xl font-semibold tabular-nums text-white">{money(item.total)}</p>
        <p className="mt-1 text-[10px] text-slate-500">{item.rate > 0 ? "+" : ""}{item.rate}% sobre el escenario base</p>
      </div>)}
    </div>
    <div className="mt-5 rounded-xl border border-red-500/15 bg-red-500/[0.04] p-4">
      <div className="flex items-center justify-between gap-3"><label htmlFor="scenario-adjustment" className="text-xs font-medium text-slate-200">Ajuste manual del supuesto</label><strong className="text-sm tabular-nums text-red-300">{adjustment > 0 ? "+" : ""}{adjustment}%</strong></div>
      <input id="scenario-adjustment" type="range" min="-20" max="20" step="1" value={adjustment} onChange={(event) => setAdjustment(Number(event.target.value))} className="mt-3 w-full accent-red-500" />
      <div className="mt-1 flex justify-between text-[10px] text-slate-500"><span>-20%</span><span>0%</span><span>+20%</span></div>
      <p className="mt-4 text-xs text-slate-300">Total ajustado (valor estimado): <strong className="text-white">{money(adjusted)}</strong></p>
    </div>
    <p className="mt-4 text-[10px] leading-5 text-slate-600">Los escenarios aplican porcentajes explícitos a la suma del pronóstico. Sirven para planificación presupuestaria; no representan elasticidad, causalidad ni un nuevo entrenamiento estadístico.</p>
  </div>;
}
