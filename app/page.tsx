"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, BarChart3, Shield, Zap, CreditCard, Mail, LogOut, RefreshCw } from "lucide-react";
import ParticlesBackground from "@/components/ParticlesBackground";
import { getBillingStatus, requestMagicLink, requestPasswordReset, loginAccount, logoutAccount } from "@/lib/api";

const RECURRENTE_CHECKOUT_URL =
  process.env.NEXT_PUBLIC_RECURRENTE_CHECKOUT_URL ||
  "https://app.recurrente.com/s/willy-salan/forescast_pro";

type Mode = "register" | "login" | "magic" | "recover";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [credential, setCredential] = useState("");
  const [billingStatus, setBillingStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("fp_access_token") || localStorage.getItem("fp_api_key");
    if (!saved) {
      setRestoring(false);
      return;
    }
    setCredential(saved);
    setName(localStorage.getItem("fp_tenant_name") || "");
    setEmail(localStorage.getItem("fp_tenant_email") || "");
    getBillingStatus(saved).then((billing) => {
      if (billing.active || billing.status === "trialing" || billing.status === "legacy") {
        router.replace("/dashboard");
        return;
      }
      setBillingStatus(billing.status);
      setNotice(billing.status === "expired"
        ? "Tu prueba gratuita terminó. Puedes contratar el plan para recuperar el acceso."
        : "La cuenta existe, pero su suscripción requiere atención.");
    }).catch(() => {
      setCredential("");
      setMode("login");
      setNotice("No se pudo restaurar la sesión guardada. Solicita un enlace seguro para volver a entrar.");
    }).finally(() => setRestoring(false));
  }, [router]);

  const saveSession = (result: { access_token: string; name: string; email: string }) => {
    localStorage.setItem("fp_access_token", result.access_token);
    localStorage.setItem("fp_tenant_name", result.name);
    localStorage.setItem("fp_tenant_email", result.email);
    localStorage.removeItem("fp_api_key");
    router.replace("/dashboard");
  };

  const handleRequestLink = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setNotice("");
    try {
      if (mode === "login") {
        const result = await loginAccount(email.trim().toLowerCase(), password);
        saveSession(result);
        return;
      }
      const result = mode === "recover"
        ? await requestPasswordReset(email.trim().toLowerCase())
        : await requestMagicLink(email.trim().toLowerCase(), mode === "register" ? name.trim() : undefined);
      setSent(true);
      setNotice(result.message);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "No se pudo enviar el enlace.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (credential) await logoutAccount(credential).catch(() => false);
    localStorage.removeItem("fp_access_token");
    localStorage.removeItem("fp_api_key");
    localStorage.removeItem("fp_tenant_name");
    localStorage.removeItem("fp_tenant_email");
    setCredential("");
    setBillingStatus("");
    setSent(false);
    setMode("login");
    setNotice("Sesión cerrada. Escribe tu correo y te enviaremos un enlace nuevo.");
  };

  const features = [
    { icon: BarChart3, title: "Forecast con Holt-Winters", desc: "Suavizamiento exponencial con tendencia y estacionalidad semanal; muestra rangos estimados." },
    { icon: Shield, title: "Datos separados por empresa", desc: "Ventas, cargas y modelos se guardan en PostgreSQL y las consultas se aíslan por empresa." },
    { icon: Zap, title: "Carga documental", desc: "Carga PDF con tablas digitales, Excel o CSV. ForecastRevelion reconoce fechas y métricas de ventas." },
  ];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticlesBackground />
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 md:py-20">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-14 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-300">
            <Sparkles className="h-3.5 w-3.5" /> Executive Intelligence · LATAM Edition
          </div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight text-white md:text-6xl">
            ForecastRevelion <span className="bg-gradient-to-r from-red-300 to-red-500 bg-clip-text text-transparent">LATAM</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-400">
            Business Forecasting & Intelligence para empresas de Latinoamérica.
            Pronósticos Holt-Winters explicables, backtesting y señales de negocio.
          </p>
        </motion.div>

        <div className="grid items-start gap-8 md:grid-cols-2">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="space-y-5">
            {features.map((feature) => (
              <div key={feature.title} className="glass flex gap-4 rounded-xl border border-slate-700/40 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-500/10">
                  <feature.icon className="h-5 w-5 text-red-400" />
                </div>
                <div><h3 className="font-medium text-white">{feature.title}</h3><p className="mt-0.5 text-sm text-slate-400">{feature.desc}</p></div>
              </div>
            ))}
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }} className="glass-strong rounded-2xl border border-red-500/20 p-6 md:p-8">
            {restoring ? (
              <div className="py-10 text-center text-slate-400">Comprobando tu cuenta...</div>
            ) : credential && billingStatus && billingStatus !== "trialing" && billingStatus !== "legacy" ? (
              <div className="py-3 text-center">
                <CreditCard className="mx-auto mb-4 h-8 w-8 text-red-400" />
                <h2 className="mb-2 text-xl font-semibold text-white">{billingStatus === "expired" ? "Tu prueba terminó" : "Activa tu suscripción"}</h2>
                <p className="mb-5 text-sm text-slate-400">{notice}</p>
                <a href={RECURRENTE_CHECKOUT_URL} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-red-500 to-red-600 px-4 py-3 font-semibold text-slate-950">
                  <CreditCard className="h-4 w-4" /> Pagar Q299 / mes en Recurrente
                </a>
                <button onClick={handleLogout} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-600 px-4 py-3 text-sm text-slate-300"><LogOut className="h-4 w-4" /> Cerrar sesión</button>
              </div>
            ) : credential ? (
              <div className="py-10 text-center text-slate-400">Abriendo tu panel...</div>
            ) : sent ? (
              <div className="py-5 text-center">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-300"><Mail className="h-7 w-7" /></div>
                <h2 className="text-xl font-semibold text-white">{mode === "recover" ? "Revisa tu correo" : "Revisa tu correo"}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-300">{notice || "La solicitud fue recibida."} <strong className="text-white">{email}</strong></p>
                <p className="mt-3 text-xs text-slate-500">{mode === "recover" ? "El enlace de recuperación vence en 30 minutos." : "El enlace de acceso es de un solo uso y vence en 10 minutos."} Revisa también Spam o Promociones.</p>
                {error && <p role="alert" className="mt-4 text-sm text-rose-400">{error}</p>}
                <button onClick={() => { setSent(false); setError(""); }} className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-600 px-4 py-3 text-sm text-slate-300"><RefreshCw className="h-4 w-4" /> Volver</button>
              </div>
            ) : (
              <>
                <div className="mb-6 flex rounded-xl border border-white/10 bg-black/20 p-1">
                  <button type="button" onClick={() => { setMode("login"); setError(""); setNotice(""); }} className={"flex-1 rounded-lg px-3 py-2 text-sm font-medium " + (mode === "login" ? "bg-red-500 text-white" : "text-slate-400")}>Iniciar sesión</button>
                  <button type="button" onClick={() => { setMode("register"); setError(""); setNotice(""); }} className={"flex-1 rounded-lg px-3 py-2 text-sm font-medium " + (mode === "register" ? "bg-red-500 text-white" : "text-slate-400")}>Crear empresa</button>
                </div>
                <h2 className="mb-1 text-xl font-semibold text-white">
                  {mode === "register" ? "Crear cuenta empresarial" : mode === "recover" ? "Recuperar contraseña" : mode === "magic" ? "Acceder con enlace seguro" : "Iniciar sesión"}
                </h2>
                <p className="mb-6 text-sm text-slate-400">
                  {mode === "register"
                    ? "Recibe 7 días de acceso completo después de verificar tu correo. Sin tarjeta ni cobros automáticos."
                    : mode === "recover"
                      ? "Te enviaremos un enlace para establecer una contraseña nueva. Vence en 30 minutos."
                      : mode === "magic"
                        ? "Te enviaremos un enlace de acceso de un solo uso. No necesitas contraseña."
                        : "Ingresa el correo y la contraseña de tu empresa."}
                </p>
                <form onSubmit={handleRequestLink} className="space-y-4">
                  {mode === "register" && <label className="block text-xs text-slate-400">Nombre de empresa / proyecto *
                    <input type="text" required minLength={2} maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-600 bg-slate-900/80 px-4 py-3 text-white" placeholder="Ej: Distribuidora El Sol" autoComplete="organization" />
                  </label>}
                  <label className="block text-xs text-slate-400">Correo electrónico *
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-600 bg-slate-900/80 px-4 py-3 text-white" placeholder="tu@empresa.com" autoComplete="email" />
                  </label>
                  {mode === "login" && <label className="block text-xs text-slate-400">Contraseña *
                    <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-600 bg-slate-900/80 px-4 py-3 text-white" placeholder="Tu contraseña" autoComplete="current-password" />
                  </label>}
                  {error && <p role="alert" className="text-sm text-rose-400">{error}</p>}
                  {notice && <p role="status" className="text-sm text-emerald-300">{notice}</p>}
                  <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-red-500 to-red-600 px-4 py-3 font-semibold text-slate-950 disabled:opacity-60">
                    {loading
                      ? mode === "login" ? "Iniciando sesión..." : "Enviando..."
                      : mode === "login" ? "Iniciar sesión" : mode === "recover" ? "Enviar enlace de recuperación" : mode === "register" ? "Enviar enlace de verificación" : "Enviar enlace de acceso"}
                    {!loading && <ArrowRight className="h-4 w-4" />}
                  </button>
                </form>
                {mode === "register" || mode === "magic"
                  ? <p className="mt-5 text-center text-xs text-slate-500">Enlace de un solo uso · Válido durante 10 minutos</p>
                  : mode === "login"
                    ? <p className="mt-5 text-center text-xs text-slate-500">Sesión segura · Revocable desde tu cuenta</p>
                    : <p className="mt-5 text-center text-xs text-slate-500">El enlace de recuperación vence en 30 minutos.</p>}
                {mode === "register" && <p className="mt-3 text-center text-xs text-slate-500">¿Ya tienes una empresa? <button type="button" onClick={() => { setMode("login"); setError(""); setNotice(""); setPassword(""); }} className="text-red-300">Inicia sesión</button></p>}
                {mode === "login" && <div className="mt-4 flex flex-col gap-2 text-center text-xs">
                  <button type="button" onClick={() => { setMode("recover"); setError(""); setNotice(""); setPassword(""); }} className="text-red-300">¿Olvidaste tu contraseña?</button>
                  <button type="button" onClick={() => { setMode("magic"); setError(""); setNotice(""); setPassword(""); }} className="text-slate-400">Entrar con enlace mágico</button>
                </div>}
                {(mode === "magic" || mode === "recover") && <p className="mt-4 text-center text-xs text-slate-500">
                  <button type="button" onClick={() => { setMode("login"); setError(""); setNotice(""); setPassword(""); }} className="text-red-300">Volver a iniciar sesión</button>
                </p>}
              </>
            )}
          </motion.div>
        </div>
        <p className="mt-12 text-center text-xs text-slate-600">ForecastRevelion LATAM · Powered by Holt-Winters · FastAPI</p>
      </div>
    </div>
  );
}
