"use client";

import { useEffect, useState } from "react";

type InstallChoice = {
  outcome: "accepted" | "dismissed";
  platform: string;
};

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<InstallChoice>;
};

type NavigatorWithStandalone = Navigator & {
  standalone?: boolean;
};

export default function PwaInstall() {
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isAppleMobile, setIsAppleMobile] = useState(false);

  useEffect(() => {
    const nav = window.navigator as NavigatorWithStandalone;
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      nav.standalone === true;

    setInstalled(standalone);

    const userAgent = nav.userAgent.toLowerCase();
    setIsAppleMobile(
      /iphone|ipad|ipod/.test(userAgent) ||
        (nav.platform === "MacIntel" && nav.maxTouchPoints > 1),
    );

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalled(true);
      setInstallEvent(null);
      setShowInstructions(false);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!installEvent) {
      setShowInstructions((current) => !current);
      return;
    }

    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") {
        setShowInstructions(false);
      }
      setInstallEvent(null);
    } catch {
      setShowInstructions(true);
    }
  };

  if (installed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[90] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2">
      {showInstructions && (
        <section
          aria-label="Instrucciones para instalar ForecastRevelion"
          className="w-[min(21rem,calc(100vw-2rem))] rounded-2xl border border-red-500/30 bg-slate-950/95 p-4 text-sm text-slate-200 shadow-2xl backdrop-blur"
        >
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="font-semibold text-white">Instala ForecastRevelion</h2>
            <button
              type="button"
              aria-label="Cerrar instrucciones"
              onClick={() => setShowInstructions(false)}
              className="rounded-md px-2 py-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              ×
            </button>
          </div>
          {isAppleMobile ? (
            <p className="leading-relaxed">
              En iPhone o iPad: abre esta página en Safari, toca <strong>Compartir</strong>,
              selecciona <strong>Añadir a pantalla de inicio</strong> y confirma con
              <strong> Añadir</strong>.
            </p>
          ) : (
            <div className="space-y-2 leading-relaxed">
              <p>
                <strong>Android (Chrome):</strong> abre el menú ⋮ y elige
                <strong> Instalar aplicación</strong> o
                <strong> Añadir a pantalla principal</strong>.
              </p>
              <p>
                <strong>Computadora:</strong> usa el icono Instalar de la barra
                de direcciones o la opción Instalar página como aplicación del menú.
              </p>
            </div>
          )}
          <p className="mt-3 text-xs text-slate-400">
            Después encontrarás el icono de ForecastRevelion junto a tus aplicaciones.
            Se necesita conexión a internet para consultar y procesar datos.
          </p>
        </section>
      )}

      <button
        type="button"
        onClick={() => void handleInstall()}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-red-300/30 bg-gradient-to-r from-red-600 to-red-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-950/40 transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-red-300 focus:ring-offset-2 focus:ring-offset-slate-950"
        aria-expanded={showInstructions}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M9 7h6M9 17h6M12 11v4m-2-2 2 2 2-2" />
        </svg>
        {installEvent ? "Instalar ForecastRevelion" : "Instalar app"}
      </button>
    </div>
  );
}
