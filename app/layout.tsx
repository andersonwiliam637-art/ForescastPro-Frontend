import type { Metadata } from "next";
import PwaInstall from "./PwaInstall";
import "./globals.css";

export const metadata: Metadata = {
  title: "ForecastPro LATAM | Dashboard Predictivo de Ventas",
  description:
    "SaaS de forecasting de ventas con IA para Latinoamérica. Predicciones precisas, multi-tenant y listo para PyMEs.",
  keywords: ["forecasting", "ventas", "IA", "LATAM", "Guatemala", "Holt-Winters"],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/forecastpro-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/forecastpro-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ForecastPro",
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
