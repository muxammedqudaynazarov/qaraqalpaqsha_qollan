/**
 * Admin API klienti (Laravel Sanctum SPA): cookie-sessiya + XSRF-TOKEN.
 * Brauzer `api.qollan.uz` ga to'g'ridan-to'g'ri murojaat qiladi (spec 11).
 */

export class AdminApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: Record<string, string[]>,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "AdminApiError";
  }

  /** Bitta maydonning birinchi xatosi (formalar uchun). */
  field(name: string): string | undefined {
    return this.errors?.[name]?.[0];
  }
}

export type AdminClient = {
  baseUrl: string;
  get<T = unknown>(path: string): Promise<T>;
  post<T = unknown>(path: string, body?: unknown): Promise<T>;
  put<T = unknown>(path: string, body?: unknown): Promise<T>;
  del<T = unknown>(path: string): Promise<T>;
  upload<T = unknown>(path: string, form: FormData): Promise<T>;
};

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  for (const part of document.cookie.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

/** `path` — `/api/admin` ga nisbatan (masalan `/me`). */
export function createAdminClient(baseUrl: string, fetchImpl: typeof fetch = (...args) => fetch(...args)): AdminClient {
  const base = baseUrl.replace(/\/+$/, "");

  const csrf = async () => {
    await fetchImpl(`${base}/sanctum/csrf-cookie`, { credentials: "include", headers: { Accept: "application/json" } });
  };

  async function send<T>(method: string, path: string, body?: unknown, retried = false): Promise<T> {
    const writing = method !== "GET";
    if (writing && !readCookie("XSRF-TOKEN")) await csrf();

    const headers = new Headers({ Accept: "application/json", "X-Requested-With": "XMLHttpRequest" });
    const token = readCookie("XSRF-TOKEN");
    if (writing && token) headers.set("X-XSRF-TOKEN", token);

    let payload: BodyInit | undefined;
    if (body instanceof FormData) {
      payload = body;
    } else if (body !== undefined) {
      headers.set("Content-Type", "application/json");
      payload = JSON.stringify(body);
    }

    let response: Response;
    try {
      response = await fetchImpl(`${base}/api/admin${path}`, { method, headers, body: payload, credentials: "include" });
    } catch {
      throw new AdminApiError(0, "Server menen baylanıs joq.");
    }

    if (response.status === 419 && writing && !retried) {
      await csrf();
      return send<T>(method, path, body, true);
    }
    if (response.status === 204) return null as T;

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      throw new AdminApiError(response.status, data?.message || `HTTP ${response.status}`, data?.errors, data?.code);
    }
    return data as T;
  }

  return {
    baseUrl: base,
    get: (path) => send("GET", path),
    post: (path, body) => send("POST", path, body),
    put: (path, body) => send("PUT", path, body),
    del: (path) => send("DELETE", path),
    upload: (path, form) => send("POST", path, form),
  };
}
