"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, BarChart3, Shield, Zap, CreditCard, RefreshCw } from "lucide-react";
import ParticlesBackground from "@/components/ParticlesBackground";
import { createTenant, getBillingStatus } from "@/lib/api";

const RECURRENTE_CHECKOUT_URL =
  process.env.NEXT_PUBLIC_RECURRENTE_CHECKOUT_URL ||
  "https://app.recurrente.com/s/willy-salan/forescast_pro";

export default function HomePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [error, setError] = useState("");
  const [paymentMessage, setPaymentMessage] = useState("");
  const [billingStatus, setBillingStatus] = useState("");
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    const savedKey = window.localStorage.getItem("fp_api_key");
    if (!savedKey) {
      setRestoring(false);
      return;
    }

    setApiKey(savedKey);
    setName(window.localStorage.getItem("fp_tenant_name") || "");
    setEmail(window.localStorage.getItem("fp_tenant_email") || "");
    getBillingStatus(savedKey)
      .then((billing) => {
        if (billing.active || billing.status === "trialing") {
          router.replace("/dashboard");
          return;
        }
        setBillingStatus(billing.status);
        setPaymentMessage(
          billing.status === "expired"
            ? "Tus 5 días de prueba terminaron. Contrata el plan mensual para recuperar el acceso."
            : billing.status === "past_due"
              ? "Recurrente está intentando procesar tu renovación. Tu acceso conserva el período de gracia indicado."
              : "Tu cuenta sigue pendiente de confirmación. Completa el checkout con el mismo correo y vuelve a verificar."
        );
      })
      .catch(() => {
        setPaymentMessage("No se pudo consultar el estado de pago. Vuelve a intentarlo.");
      })
      .finally(() => setRestoring(false));
  }, [router]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Escribe el nombre de tu empresa o proyecto.");
      return;
    }
    if (!email.trim()) {
      setError("El correo es obligatorio y debe ser el mismo que usarás en Recurrente.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await createTenant(name.trim(), email.trim().toLowerCase());
      setApiKey(res.api_key);
      window.localStorage.setItem("fp_api_key", res.api_key);
      window.localStorage.setItem("fp_tenant_name", res.name || name.trim());
      window.localStorage.setItem("fp_tenant_email", email.trim().toLowerCase());
      router.replace("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "No se pudo crear el registro.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!apiKey) return;
    setCheckingPayment(true);
    setError("");
    try {
      const billing = await getBillingStatus(apiKey);
      if (billing.active || billing.status === "trialing") {
        router.push("/dashboard");
        return;
      }
      setBillingStatus(billing.status);
      setPaymentMessage(
        billing.status === "expired"
          ? "Tus 5 días de prueba terminaron. Contrata el plan mensual para recuperar el acceso."
          : billing.status === "past_due"
            ? "El pago está en recuperación. Recurrente puede volver a intentarlo; consulta nuevamente más tarde."
            : "Todavía no recibimos la confirmación de Recurrente. Asegúrate de haber pagado con el mismo correo y vuelve a comprobar."
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "No se pudo verificar el pago.");
    } finally {
      setCheckingPayment(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <ParticlesBackground />

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-12 md:py-20">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-medium mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Executive Intelligence · LATAM Edition
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-4">
            ForecastRevelion{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-300 to-red-500">
              LATAM
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Business Forecasting & Intelligence para empresas de Latinoamérica.
            Pronósticos Holt-Winters explicables, backtesting y señales de negocio.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="space-y-5"
          >
            {[
              {
                icon: BarChart3,
                title: "Forecast con Holt-Winters",
                desc: "Suavizamiento exponencial con tendencia y estacionalidad semanal; muestra rangos estimados.",
              },
              {
                icon: Shield,
                title: "Datos separados por empresa",
                desc: "Ventas, cargas y modelos se guardan en PostgreSQL y las consultas se aíslan por empresa.",
              },
              {
                icon: Zap,
                title: "Carga documental",
                desc: "Carga PDF con tablas digitales, Excel o CSV. ForecastRevelion reconoce fechas y métricas de ventas.",
              },
            ].map((feature, index) => (
              <div
                key={index}
                className="flex gap-4 glass rounded-xl p-4 border border-slate-700/40"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3 className="font-medium text-white">{feature.title}</h3>
                  <p className="text-sm text-slate-400 mt-0.5">{feature.desc}</p>
                </div>
              </div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 }}
            className="glass-strong rounded-2xl p-6 md:p-8 border border-red-500/20"
          >
            {restoring ? (
              <div className="text-center py-10 text-slate-400">Comprobando tu cuenta...</div>
            ) : !apiKey ? (
              <>
                <h2 className="text-xl font-semibold text-white mb-1">Crear cuenta</h2>
                <p className="text-sm text-slate-400 mb-6">
                  Crea tu cuenta y disfruta 5 días de acceso completo. No necesitas tarjeta.
                </p>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      Nombre de empresa / proyecto *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Ej: Distribuidora El Sol"
                      className="w-full px-4 py-2.5 rounded-lg bg-slate-900/80 border border-slate-600 text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">
                      Correo para registro y facturación *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="tu@empresa.com"
                      className="w-full px-4 py-2.5 rounded-lg bg-slate-900/80 border border-slate-600 text-white placeholder:text-slate-500 focus:outline-none focus:border-red-500 transition"
                    />
                    <p className="text-xs text-slate-500 mt-1.5">
                      Utiliza exactamente este mismo correo al completar el checkout de Recurrente.
                    </p>
                  </div>
                  {error && <p className="text-sm text-rose-400">{error}</p>}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-gradient-to-r from-red-500 to-red-600 text-slate-950 font-semibold hover:opacity-90 transition disabled:opacity-60"
                  >
                    {loading ? "Creando cuenta..." : "Comenzar prueba gratuita de 5 días"}
                    {!loading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center py-3">
                <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="w-7 h-7 text-red-400" />
                </div>
                <h2 className="text-xl font-semibold text-white mb-2">
                  {billingStatus === "expired" ? "Tu prueba gratuita terminó" : "Activa tu suscripción"}
                </h2>
                <p className="text-sm text-slate-300 mb-1">
                  {name || "Tu empresa"} · Q299 al mes
                </p>
                <p className="text-sm text-slate-400 mb-5">
                  {billingStatus === "expired"
                    ? "Tus 5 días de acceso gratuito finalizaron. Contrata el plan mensual para volver a utilizar ForecastRevelion."
                    : <>Completa el checkout con <strong className="text-white">{email}</strong>.</>}
                  Recurrente gestionará los cobros de renovación según la frecuencia mensual configurada en el producto.
                </p>
                {billingStatus === "trialing" && (
                  <button type="button" onClick={() => router.push("/dashboard")} className="w-full mb-3 flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 font-semibold hover:bg-emerald-500/20 transition">
                    Entrar a mi panel · prueba activa <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <a
                  href={RECURRENTE_CHECKOUT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-gradient-to-r from-red-500 to-red-600 text-slate-950 font-semibold hover:opacity-90 transition"
                >
                  <CreditCard className="w-4 h-4" />
                  Pagar Q299 / mes en Recurrente
                </a>
                <button
                  type="button"
                  onClick={handleVerifyPayment}
                  disabled={checkingPayment}
                  className="w-full mt-3 flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-slate-600 text-white font-medium hover:border-red-400 transition disabled:opacity-60"
                >
                  <RefreshCw className="w-4 h-4" />
                  {checkingPayment ? "Verificando..." : "Ya pagué, verificar acceso"}
                </button>
                {paymentMessage && (
                  <p className="text-sm text-slate-300 mt-4" role="status">
                    {paymentMessage}
                  </p>
                )}
                {error && <p className="text-sm text-rose-400 mt-3">{error}</p>}
                <p className="text-xs text-slate-500 mt-5">
                  El acceso de suscripción se habilita únicamente cuando el servidor valida el pago de Recurrente. La prueba gratuita no genera cobros ni se renueva automáticamente.
                </p>
              </div>
            )}
          </motion.div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-12">
          ForecastRevelion LATAM · Powered by Holt-Winters · FastAPI
        </p>
      </div>
    </div>
  );
}
