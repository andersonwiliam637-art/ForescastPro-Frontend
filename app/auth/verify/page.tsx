"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { verifyMagicLink } from "@/lib/api";

export default function VerifyMagicLinkPage() {
  const router = useRouter();
  const started = useRef(false);
  const [status, setStatus] = useState("Verificando tu enlace seguro...");
  const [error, setError] = useState("");

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const fragment = window.location.hash.startsWith("#")
      ? window.location.hash.slice(1)
      : "";
    const token = new URLSearchParams(fragment).get("token") || "";
    window.history.replaceState(null, "", window.location.pathname);

    if (!token) {
      setError("No encontramos el token del enlace. Solicita uno nuevo desde ForecastRevelion.");
      setStatus("");
      return;
    }

    verifyMagicLink(token).then((result) => {
      localStorage.setItem("fp_access_token", result.access_token);
      localStorage.setItem("fp_tenant_name", result.name);
      localStorage.setItem("fp_tenant_email", result.email);
      localStorage.removeItem("fp_api_key");
      setStatus(result.billing_status === "expired"
        ? "Tu identidad está verificada. Tu prueba terminó; abre tu cuenta para revisar el plan."
        : "Correo verificado. Abriendo tu empresa...");
      router.replace(result.billing_status === "expired" ? "/" : "/dashboard");
    }).catch((cause) => {
      setError(cause instanceof Error ? cause.message : "El enlace no es válido o ya fue utilizado.");
      setStatus("");
    });
  }, [router]);

  return <main className="flex min-h-screen items-center justify-center bg-[#090b10] px-4 text-white">
    <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#11141b] p-7 text-center">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-2xl text-red-300">✦</div>
      <h1 className="text-xl font-semibold">ForecastRevelion</h1>
      {status && <p className="mt-3 text-sm text-slate-300">{status}</p>}
      {error && <>
        <p role="alert" className="mt-4 text-sm text-rose-300">{error}</p>
        <button onClick={() => router.replace("/")} className="mt-6 w-full rounded-lg bg-red-500 px-4 py-3 font-semibold text-white">Volver al acceso</button>
      </>}
    </section>
  </main>;
}
