"use client";
import type { PredictPoint, AccuracyResponse, AccuracyMetrics } from "@/lib/api";
type Props = { tenantName: string; data: PredictPoint[]; horizon: number; rowsAnalyzed: number | null; accuracy?: AccuracyResponse | null };
const number = (value: number) => value.toLocaleString("es-GT", { maximumFractionDigits: 2 });
const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
export default function ExecutiveReport({ tenantName, data, horizon, rowsAnalyzed, accuracy }: Props) {
  const downloadReport = () => {
    if (!data.length) return;
    const values = data.map((p) => p.yhat);
    const average = values.reduce((s, v) => s + v, 0) / values.length;
    const total = values.reduce((s, v) => s + v, 0);
    const variation = values[0] ? ((values[values.length - 1] - values[0]) / Math.abs(values[0])) * 100 : 0;
    const rows = data.map((p) => `<tr><td>${escapeHtml(p.ds)}</td><td>${number(p.yhat)}</td><td>${number(p.yhat_lower)}</td><td>${number(p.yhat_upper)}</td></tr>`).join("");
    const metricText = (metric?: AccuracyMetrics | null) => metric?.points
      ? ["WAPE " + (metric.wape == null ? "N/D" : number(metric.wape) + "%"),
         "MAE " + (metric.mae == null ? "N/D" : number(metric.mae)),
         "sesgo " + (metric.bias_pct == null ? "N/D" : number(metric.bias_pct) + "%"),
         metric.points + " puntos"].join(" · ")
      : "Aún no hay observaciones suficientes para medir este resultado.";
    const accuracyHtml = "<h2>Precisión y validación</h2><p><strong>Backtesting temporal:</strong> " + metricText(accuracy?.validation) + "</p><p><strong>Rendimiento observado:</strong> " + metricText(accuracy?.realized) + "</p>";
    const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Informe ejecutivo - ForecastRevelion</title>
<style>*{box-sizing:border-box}body{font:14px/1.5 Arial,sans-serif;color:#202633;margin:36px}header{border-bottom:4px solid #dc2626;padding-bottom:18px;margin-bottom:24px}.brand{font-size:12px;letter-spacing:3px;color:#dc2626;font-weight:800}h1{font-size:26px;margin:8px 0 2px}h2{font-size:16px;margin:26px 0 10px}.muted{color:#667085}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.metric{border:1px solid #e3e6eb;border-radius:10px;padding:14px}.metric small{display:block;color:#667085;text-transform:uppercase;font-size:10px;letter-spacing:1px}.metric strong{display:block;font-size:21px;margin-top:6px}table{width:100%;border-collapse:collapse;font-size:11px}th,td{text-align:right;padding:8px;border-bottom:1px solid #e8ebef}th:first-child,td:first-child{text-align:left}th{background:#f4f5f7;color:#475467}.note{background:#fff7ed;border-left:4px solid #f97316;padding:12px;color:#7c2d12;font-size:12px}footer{margin-top:28px;border-top:1px solid #e5e7eb;padding-top:12px;color:#667085;font-size:10px}.actions{display:flex;justify-content:flex-end;margin-bottom:16px}.actions button{background:#dc2626;color:white;border:0;padding:10px 16px;border-radius:8px;font-weight:700;cursor:pointer}@media print{body{margin:16mm}.actions{display:none}tr{break-inside:avoid}}@media(max-width:600px){body{margin:18px}.grid{grid-template-columns:1fr}}</style></head><body>
<div class="actions"><button onclick="window.print()">Imprimir / Guardar como PDF</button></div><header><div class="brand">FORECASTREVELION</div><h1>Informe ejecutivo de proyección</h1><div class="muted">${escapeHtml(tenantName)} · Generado el ${new Date().toLocaleDateString("es-GT")}</div></header>
<p>Resumen de la proyección calculada a partir de los datos históricos cargados en el espacio empresarial.</p>
<div class="grid"><div class="metric"><small>Horizonte</small><strong>${horizon} días</strong></div><div class="metric"><small>Promedio diario estimado</small><strong>Q ${number(average)}</strong></div><div class="metric"><small>Variación primer a último punto</small><strong>${variation >= 0 ? "+" : ""}${variation.toFixed(1)}%</strong></div><div class="metric"><small>Acumulado estimado</small><strong>Q ${number(total)}</strong></div><div class="metric"><small>Registros históricos</small><strong>${rowsAnalyzed === null ? "No disponible" : number(rowsAnalyzed)}</strong></div><div class="metric"><small>Puntos proyectados</small><strong>${data.length}</strong></div></div>
\${accuracyHtml}\${accuracyHtml}<h2>Detalle diario de la proyección</h2><table><thead><tr><th>Fecha</th><th>Estimación central</th><th>Rango inferior</th><th>Rango superior</th></tr></thead><tbody>${rows}</tbody></table>
<h2>Metodología y lectura de resultados</h2><p>El motor utiliza Holt-Winters, un método estadístico de series temporales que modela nivel, tendencia y estacionalidad cuando los datos disponibles permiten estimarla.</p><div class="note"><strong>Importante:</strong> los valores son estimaciones basadas en el historial disponible, no garantías de ventas futuras. Los rangos inferior y superior son bandas de variación reportadas por el modelo y deben interpretarse como escenarios orientativos.</div><footer>ForecastRevelion · Informe generado desde el panel ejecutivo. Los resultados dependen de la calidad, cobertura y representatividad de los datos de entrada.</footer>
<script>window.addEventListener("load",()=>setTimeout(()=>window.print(),350));</script></body></html>`;
    const popup = window.open("", "_blank");
    if (!popup) { window.alert("Permite las ventanas emergentes para generar el informe."); return; }
    popup.document.open(); popup.document.write(html); popup.document.close();
  };
  return <button type="button" onClick={downloadReport} className="inline-flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs font-semibold text-red-200 transition hover:bg-red-500/20">Generar informe PDF</button>;
}