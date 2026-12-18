import type { Metadata } from "next";
import PwaInstall from "./PwaInstall";
import "./globals.css";

export const metadata: Metadata = {
  title: "ForecastRevelion | Business Forecasting & Intelligence",
  description:
    "Plataforma de pronóstico empresarial con Holt-Winters, backtesting temporal y analítica explicable para Latinoamérica.",
  keywords: ["forecasting", "ventas", "IA", "LATAM", "Guatemala", "Holt-Winters"],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/forecastrevelion.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/forecastrevelion.svg", type: "image/svg+xml" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ForecastRevelion",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <head>
        <meta name="theme-color" content="#e11d48" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-slate-950 text-slate-100">
        {children}
        <PwaInstall />
      </body>
    </html>
  );
}
