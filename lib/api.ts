
export interface AuthResponse {
  access_token: string;
  token_type: "bearer";
  expires_at: string;
  tenant_id: string;
  name: string;
  email: string;
  billing_status: string;
  trial_ends_at?: string | null;
  trial_days_remaining?: number;
}

export interface MagicLinkRequestResponse {
  status: string;
  message: string;
  expires_in_minutes: number;
}

export const requestMagicLink = (email: string, companyName?: string) =>
  authRequest<MagicLinkRequestResponse>("/auth/magic-link/request", {
    email,
    ...(companyName ? { company_name: companyName } : {}),
  });

export const verifyMagicLink = (token: string) =>
  authRequest<AuthResponse>("/auth/magic-link/verify", { token });

const authHeaders = (credential: string, extra: HeadersInit = {}): HeadersInit =>
  credential.startsWith("frs_")
    ? { ...extra, Authorization: `Bearer ${credential}` }
    : { ...extra, "X-API-Key": credential };

export class ApiRequestError extends Error {
  constructor(message: string, public readonly status: number) {
    super(`HTTP ${status}: ${message}`);
    this.name = "ApiRequestError";
  }
}

async function parseApiResponse<T>(response: Response, fallback: string): Promise<T> {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiRequestError(payload?.detail || fallback, response.status);
  return payload as T;
}

async function authRequest<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new Error("No se pudo conectar con ForecastRevelion. Comprueba tu conexión y vuelve a intentar.");
  }
  return parseApiResponse<T>(response, "No se pudo completar la solicitud.");
}

export const registerAccount = (name: string, email: string, password: string) =>
  authRequest<AuthResponse>("/auth/register", { name, email, password });

export const loginAccount = (email: string, password: string) =>
  authRequest<AuthResponse>("/auth/login", { email, password });

export const logoutAccount = async (token: string) => {
  const response = await fetch(API_BASE + "/auth/logout", { method: "POST", headers: authHeaders(token), cache: "no-store" });
  return response.ok;
};

export const requestPasswordReset = (email: string) =>
  authRequest<{ status: string; message: string }>("/auth/forgot-password", { email });

export const resetPassword = (token: string, password: string) =>
  authRequest<{ status: string; message: string }>("/auth/reset-password", { token, password });

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://forecastpro-latam.onrender.com";

export interface TenantCreateResponse {
  tenant_id: string;
  api_key: string;
  name: string;
  billing_status: "trialing" | string;
  trial_started_at?: string;
  trial_ends_at?: string;
  trial_days_remaining?: number;
  message?: string;
}

export interface BillingStatusResponse {
  tenant_id: string;
  status: string;
  active: boolean;
  currency?: string | null;
  amount_in_cents?: number | null;
  last_payment_at?: string | null;
  grace_until?: string | null;
  current_period_end?: string | null;
  cancel_at?: string | null;
  cancel_at_period_end?: boolean;
  trial_started_at?: string | null;
  trial_ends_at?: string | null;
  trial_days_remaining?: number;
}

export interface PredictPoint {
  ds: string;
  yhat: number;
  yhat_lower: number;
  yhat_upper: number;
}

export interface DetectedTable {
  source: string;
  date_column: string;
  sales_column: string;
  rows_detected: number;
}

export interface UploadResponse {
  tenant_id: string;
  rows: number;
  rows_removed: number;
  duplicate_rows_aggregated: number;
  missing_days_in_range: number;
  date_min: string;
  date_max: string;
  message: string;
  file_format?: string;
  detected_table_count?: number;
  detected_tables?: DetectedTable[];
  detected_date_column?: string;
  detected_sales_column?: string;
  detected_source_count?: number;
  detected_sources?: string;
}

export interface PredictResponse {
  tenant_id: string;
  forecast: PredictPoint[];
  days: number;
  generated_at: string;
  forecast_run_id?: string;
  engine: string;
}

export async function createTenant(name: string, email: string): Promise<TenantCreateResponse> {
  const res = await fetch(`${API_BASE}/tenants`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  });
  return parseApiResponse<TenantCreateResponse>(res, "Error al crear tenant");
}


export async function getBillingStatus(apiKey: string): Promise<BillingStatusResponse> {
  const res = await fetch(`${API_BASE}/billing/status`, {
    headers: authHeaders(apiKey),
    cache: "no-store",
  });
  return parseApiResponse<BillingStatusResponse>(res, "No se pudo verificar el estado del pago");
}

export async function uploadCSV(apiKey: string, file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    headers: authHeaders(apiKey),
    body: form,
  });
  return parseApiResponse<UploadResponse>(res, "Error al subir archivo");
}

export interface TrainResponse {
  tenant_id: string;
  status: string;
  message: string;
  rows_trained: number;
  engine: string;
  last_trained_at: string;
  validation: AccuracyResponse["validation"];
}

export async function trainModel(apiKey: string): Promise<TrainResponse> {
  const res = await fetch(`${API_BASE}/train`, {
    method: "POST",
    headers: authHeaders(apiKey),
    cache: "no-store",
  });
  return parseApiResponse<TrainResponse>(res, "Error al entrenar modelo");
}

export async function predict(apiKey: string, days: number = 30): Promise<PredictResponse> {
  const res = await fetch(`${API_BASE}/predict?days=${days}`, {
    headers: authHeaders(apiKey),
  });
  return parseApiResponse<PredictResponse>(res, "Error al generar forecast");
}

export async function getMe(apiKey: string): Promise<any> {
  const res = await fetch(`${API_BASE}/me`, {
    headers: authHeaders(apiKey),
  });
  return parseApiResponse<Record<string, unknown>>(res, "No se pudo validar la sesión de empresa");
}

export interface HealthResponse {
  status: string;
  database: string;
  service: string;
  version: string;
  engine: string;
  timestamp: string;
}

export async function getHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/health`, { cache: "no-store" });
  return parseApiResponse<HealthResponse>(res, "No se pudo consultar la salud del backend");
}

export async function healthCheck(): Promise<boolean> {
  try {
    const health = await getHealth();
    return health.status === "ok" && health.database === "connected";
  } catch {
    return false;
  }
}


export interface AccuracyMetrics {
  status: string;
  wape: number | null;
  mae: number | null;
  bias_pct: number | null;
  points: number;
  folds?: number;
  horizon?: number;
  details?: Array<Record<string, number | string | null>>;
  evaluated_at?: string;
  latest_actual_date?: string | null;
}

export interface AccuracyResponse {
  validation: AccuracyMetrics | null;
  realized: AccuracyMetrics;
}

export interface InsightAlert {
  id: string;
  type: "anomaly" | "trend";
  severity: "medium" | "high";
  title: string;
  description: string;
  value_pct: number | null;
  score: number | null;
  date: string;
}

export interface InsightsResponse {
  status: string;
  alerts: InsightAlert[];
  reason?: string;
  signal_method?: string;
  generated_at: string;
}

export async function getAccuracy(apiKey: string): Promise<AccuracyResponse> {
  const res = await fetch(`${API_BASE}/accuracy`, {
    headers: authHeaders(apiKey), cache: "no-store",
  });
  return parseApiResponse<AccuracyResponse>(res, "No se pudo consultar la precisión del pronóstico.");
}

export async function getInsights(apiKey: string): Promise<InsightsResponse> {
  const res = await fetch(`${API_BASE}/insights`, {
    headers: authHeaders(apiKey), cache: "no-store",
  });
  return parseApiResponse<InsightsResponse>(res, "No se pudieron consultar las señales analíticas.");
}
