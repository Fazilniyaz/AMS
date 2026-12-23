import type { Bill, BillDraft, BillListResponse, ShopConfig, ShopIdentity } from "./types";
import { clearToken, getToken, setToken } from "./auth";

const BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000").replace(/\/$/, "");

export interface FieldError {
  path: string;
  message: string;
}

export class ApiError extends Error {
  code?: string;
  status?: number;
  fields?: FieldError[];
  meta?: Record<string, unknown>;

  constructor(
    message: string,
    extra: Partial<Pick<ApiError, "code" | "status" | "fields" | "meta">> = {}
  ) {
    super(message);
    this.name = "ApiError";
    Object.assign(this, extra);
  }
}

const UNREACHABLE =
  "Cannot reach the billing server. Check that the backend is running and NEXT_PUBLIC_API_BASE_URL is correct.";

function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * A rejected token means the session is over. Clearing it here - in the one
 * place every request passes through - is what makes the gate close on expiry
 * without every screen having to check.
 */
function handleUnauthorized(code?: string) {
  if (code === "AUTH_NOT_CONFIGURED") return;
  if (getToken()) clearToken();
}

async function send(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${BASE}${path}`, { ...init, cache: "no-store" });
  } catch {
    throw new ApiError(UNREACHABLE);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await send(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
      ...(init?.headers ?? {}),
    },
  });

  const text = await res.text();
  let data: unknown = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new ApiError(`The server returned an unexpected response (HTTP ${res.status}).`);
    }
  }

  if (!res.ok) {
    const err = (
      data as {
        error?: {
          message?: string;
          code?: string;
          fields?: FieldError[];
          meta?: Record<string, unknown>;
        };
      }
    )?.error;

    if (res.status === 401) handleUnauthorized(err?.code);

    throw new ApiError(err?.message || `Request failed (HTTP ${res.status}).`, {
      code: err?.code,
      status: res.status,
      fields: err?.fields,
      meta: err?.meta,
    });
  }

  return data as T;
}

/** Images need the header too, so they are fetched rather than set as a src. */
async function requestBlob(path: string, init: RequestInit = {}): Promise<Blob> {
  const res = await send(path, {
    ...init,
    headers: { ...authHeaders(), ...(init.headers ?? {}) },
  });

  if (!res.ok) {
    const text = await res.text();
    let message = `Could not render the bill (HTTP ${res.status}).`;
    let code: string | undefined;
    try {
      const parsed = JSON.parse(text)?.error;
      message = parsed?.message ?? message;
      code = parsed?.code;
    } catch {
      /* keep the default */
    }
    if (res.status === 401) handleUnauthorized(code);
    throw new ApiError(message, { code, status: res.status });
  }

  return res.blob();
}

export const api = {
  /** Public: the shop's name block for the login screen. */
  shop: () => request<ShopIdentity>("/api/shop"),

  login: async (passcode: string) => {
    const res = await request<{ token: string; expiresAt: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ passcode }),
    });
    setToken(res.token);
    return res;
  },

  /** Confirms a stored token is still live. */
  me: () => request<{ ok: true; expiresAt: string }>("/api/auth/me"),

  signOut: () => clearToken(),

  config: () => request<ShopConfig>("/api/config"),

  createBill: (draft: BillDraft) =>
    request<{ bill: Bill }>("/api/bills", {
      method: "POST",
      body: JSON.stringify(draft),
    }).then((r) => r.bill),

  listBills: (params: { search?: string; status?: string; page?: number; limit?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.status) qs.set("status", params.status);
    if (params.page) qs.set("page", String(params.page));
    if (params.limit) qs.set("limit", String(params.limit));
    const suffix = qs.toString() ? `?${qs}` : "";
    return request<BillListResponse>(`/api/bills${suffix}`);
  },

  getBill: (id: string) => request<{ bill: Bill }>(`/api/bills/${id}`).then((r) => r.bill),

  sendBill: (id: string, phone?: string) =>
    request<{ bill: Bill; mode: string }>(`/api/bills/${id}/send`, {
      method: "POST",
      body: JSON.stringify(phone ? { phone } : {}),
    }),

  billImage: (id: string) => requestBlob(`/api/bills/${id}/image.png`),

  /** Renders an unsaved draft so the counter can check it before committing a bill number. */
  previewImage: (draft: BillDraft) =>
    requestBlob("/api/bills/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    }),
};
