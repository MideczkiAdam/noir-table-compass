import { ServiceError, type ServiceErrorCode } from "./errors";
import { clearStoredSession, getStoredSession } from "./sessionStore";

/**
 * The single place that talks HTTP. The mock services do not use it yet;
 * the real services (see README) call `apiClient.get/post/...` and nothing else.
 *
 * Base URL: set VITE_API_BASE_URL (e.g. https://localhost:5001/api).
 */
export const API_BASE_URL: string =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined) ?? "/api";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface RequestOptions {
  body?: unknown;
  /** Query string parameters; undefined values are skipped. */
  query?: Record<string, string | number | undefined>;
  signal?: AbortSignal;
}

/** Shape of ASP.NET Core ProblemDetails, plus an optional machine-readable code. */
interface ProblemDetails {
  title?: string;
  detail?: string;
  code?: string;
}

const STATUS_CODES: Record<number, ServiceErrorCode> = {
  400: "VALIDATION",
  401: "UNAUTHORIZED",
  403: "UNAUTHORIZED",
  404: "NOT_FOUND",
  409: "TABLE_TAKEN",
  422: "VALIDATION",
};

const KNOWN_CODES: readonly ServiceErrorCode[] = [
  "INVALID_CREDENTIALS",
  "EMAIL_TAKEN",
  "UNAUTHORIZED",
  "TABLE_TAKEN",
  "NOT_FOUND",
  "VALIDATION",
];

function buildUrl(path: string, query: RequestOptions["query"]): string {
  const base = API_BASE_URL.replace(/\/+$/, "");
  const url = `${base}/${path.replace(/^\/+/, "")}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) params.set(key, String(value));
  }
  const queryString = params.toString();
  return queryString ? `${url}?${queryString}` : url;
}

function authHeaders(): Record<string, string> {
  const token = getStoredSession()?.token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function toServiceError(response: Response): Promise<ServiceError> {
  let problem: ProblemDetails = {};
  try {
    problem = (await response.json()) as ProblemDetails;
  } catch {
    // no JSON body
  }
  const fromBody = KNOWN_CODES.find((code) => code === problem.code);
  const code = fromBody ?? STATUS_CODES[response.status] ?? "UNKNOWN";
  if (response.status === 401) clearStoredSession();
  return new ServiceError(
    code,
    problem.detail ?? problem.title ?? "A kiszolgáló hibát jelzett. Kérjük, próbálja újra.",
  );
}

async function request<T>(method: HttpMethod, path: string, options: RequestOptions = {}): Promise<T> {
  const init: RequestInit = {
    method,
    headers: {
      Accept: "application/json",
      ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...authHeaders(),
    },
  };
  if (options.body !== undefined) init.body = JSON.stringify(options.body);
  if (options.signal) init.signal = options.signal;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, options.query), init);
  } catch {
    throw new ServiceError("NETWORK", "Nem sikerült elérni a kiszolgálót. Ellenőrizze a kapcsolatot.");
  }

  if (!response.ok) throw await toServiceError(response);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<RequestOptions, "body">) => request<T>("GET", path, options),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">) =>
    request<T>("POST", path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">) =>
    request<T>("PUT", path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">) =>
    request<T>("PATCH", path, { ...options, body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, "body">) =>
    request<T>("DELETE", path, options),
};
