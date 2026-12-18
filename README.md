# ForecastRevelion – Business Forecasting & Intelligence

Frontend Next.js 16.5 + React 19 + TypeScript + Tailwind + Framer Motion + React Three Fiber 9 + Drei 10 + Recharts 3.

## Capacidades de la plataforma

- Tema gris oscuro + azul perla con destellos
- Glassmorphism y animaciones fluidas
- Visualización 3D interactiva del forecast
- Flujo funcional actual:
  1. Crear tenant → API Key
  2. Subir archivos CSV o Excel (.xlsx/.xls)
  3. Entrenar modelo Holt-Winters
  4. Generar forecast (30/60/90 días)
  5. KPIs + gráfica 2D + 3D + tabla + descarga

## Conectado a

`https://forecastpro-latam.onrender.com`

## Desarrollo local

```bash
cd ForescastPro-Frontend
npm install
npm run dev
```

Abre http://localhost:3000

## Variables de entorno (opcional)

Crea `.env.local`:

```
NEXT_PUBLIC_API_URL=https://forecastpro-latam.onrender.com
```

## Deploy en Vercel

1. Sube este folder a un repo de GitHub (o al mismo ForecastPro-LATAM).
2. En Vercel → New Project → importa el repo.
3. Root Directory: `ForecastPro-Frontend` (si está dentro de otro repo).
4. Deploy.

## Estructura

```
app/
  page.tsx          → Landing + crear acceso
  dashboard/page.tsx → Dashboard principal
components/
  ParticlesBackground.tsx
  GlassPanel.tsx
  KPICards.tsx
  ForecastChart.tsx
  Forecast3D.tsx
  UploadZone.tsx
lib/api.ts          → Cliente de la API
```

## Notas Master Senior

- Diseño pensado para vender a PyMEs LATAM.
- El 3D es el “wow”; el flujo CSV/Excel → Train → Predict es lo que cierra la venta.
- Free tier de Vercel es suficiente para el MVP.


## Analítica y medición

- Motor único de pronóstico: Holt-Winters.
- Backtesting temporal rolling-origin con WAPE, MAE y sesgo.
- Historial de proyecciones para medir resultados contra ventas reales posteriores.
- Simulador de escenarios basado en supuestos modificables; no entrena otro algoritmo.
- Alertas descriptivas de anomalías y cambios semanales mediante reglas robustas.
- Los resultados históricos de precisión solo se muestran cuando existe evidencia fuera de muestra.
