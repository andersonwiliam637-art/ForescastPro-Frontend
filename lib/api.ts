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
  forecast: PredictPoint[];
  days: number;
  tenant?: string;
}

export async function createTenant(name: string, email: string): Promise<TenantCreateResponse> {
  const res = await fetch(`${API_BASE}/tenants`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Error al crear tenant");
  }
  return res.json();
}


export async function getBillingStatus(apiKey: string): Promise<BillingStatusResponse> {
  const res = await fetch(`${API_BASE}/billing/status`, {
    headers: { "X-API-Key": apiKey },
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "No se pudo verificar el estado del pago");
  }
  return res.json();
}

export async function uploadCSV(apiKey: string, file: File): Promise<UploadResponse> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    headers: { "X-API-Key": apiKey },
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Error al subir archivo");
  }
  return res.json();
}

export async function trainModel(apiKey: string): Promise<{ message: string; status?: string }> {
  const res = await fetch(`${API_BASE}/train`, {
    method: "POST",
    headers: { "X-API-Key": apiKey },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Error al entrenar modelo");
  }
  return res.json();
}

export async function predict(apiKey: string, days: number = 30): Promise<PredictResponse> {
  const res = await fetch(`${API_BASE}/predict?days=${days}`, {
    headers: { "X-API-Key": apiKey },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Error al generar forecast");
  }
  return res.json();
}

export async function getMe(apiKey: string): Promise<any> {
  const res = await fetch(`${API_BASE}/me`, {
    headers: { "X-API-Key": apiKey },
  });
  if (!res.ok) throw new Error("API Key inválida");
  return res.json();
}

export async function healthCheck(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}
