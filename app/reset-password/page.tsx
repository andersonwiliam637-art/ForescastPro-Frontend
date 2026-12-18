"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPassword } from "@/lib/api";

function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const token = params.get("token") || "";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirm) { setError("Las contraseñas no coinciden."); return; }
    setLoading(true); setError("");
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo cambiar la contraseña.");
    } finally { setLoading(false); }
  };

  return <main className="min-h-screen bg-[#090b10] px-4 py-16 text-white">
    <section className="mx-auto max-w-md rounded-2xl border border-white/10 bg-[#11141b] p-7">
      <h1 className="text-2xl font-bold">Nueva contraseña</h1>
      <p className="mt-2 text-sm text-slate-400">Crea una contraseña segura de al menos 10 caracteres para ForecastRevelion.</p>
      {done ? <div className="mt-6 space-y-4"><p className="text-sm text-emerald-300">Contraseña actualizada. Ya puedes iniciar sesión con tu correo y la nueva contraseña.</p><button onClick={() => router.replace("/")} className="w-full rounded-lg bg-red-500 px-4 py-3 font-semibold">Ir a iniciar sesión</button></div> :
      <form onSubmit={submit} className="mt-6 space-y-4">
        <input type="password" required minLength={10} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Nueva contraseña" autoComplete="new-password" className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3" />
        <input type="password" required minLength={10} maxLength={128} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Confirmar contraseña" autoComplete="new-password" className="w-full rounded-lg border border-slate-600 bg-slate-900 px-4 py-3" />
        {error && <p className="text-sm text-rose-400">{error}</p>}
        {!token && <p className="text-sm text-rose-400">Falta el enlace de recuperación. Solicita uno nuevo desde la pantalla de inicio.</p>}
        <button disabled={!token || loading} className="w-full rounded-lg bg-red-500 px-4 py-3 font-semibold disabled:opacity-50">{loading ? "Actualizando..." : "Guardar contraseña"}</button>
      </form>}
    </section>
  </main>;
}

export default function ResetPasswordPage() {
  return <Suspense fallback={<div className="min-h-screen bg-[#090b10]" />}><ResetPasswordForm /></Suspense>;
}
