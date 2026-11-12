export const getApiBase = (): string => {
  let envUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (envUrl && envUrl.length > 0) {
    // Strip trailing slashes
    envUrl = envUrl.replace(/\/+$/, "");
    // Normalize to include /api/v1 if omitted
    if (!envUrl.endsWith("/api/v1")) {
      envUrl = `${envUrl}/api/v1`;
    }
    return envUrl;
  }

  // Fallback for local development or when using proxy
  if (typeof window !== "undefined") {
    return "/api/v1";
  }
  return "http://localhost:5000/api/v1";
};

export async function apiRequest<T = any>(
  endpoint: string,
  options: (Omit<RequestInit, "body"> & { body?: any }) = {}
): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("agroai_token") : null;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    (headers as any)["Authorization"] = `Bearer ${token}`;
  }

  // Normalize endpoint to prevent double /api/v1/api/v1/ if caller passed /api/v1/...
  let cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  if (cleanEndpoint.startsWith("/api/v1/")) {
    cleanEndpoint = cleanEndpoint.substring(7); // keeps leading '/'
  } else if (cleanEndpoint === "/api/v1") {
    cleanEndpoint = "";
  }

  const apiBase = getApiBase();
  const url = `${apiBase}${cleanEndpoint}`;

  let requestBody = options.body;
  if (requestBody && typeof requestBody !== "string" && !(requestBody instanceof FormData)) {
    requestBody = JSON.stringify(requestBody);
  }

  const response = await fetch(url, {
    ...options,
    body: requestBody,
    headers,
  });

  if (!response.ok) {
    let errorDetail = "An unexpected server error occurred.";
    try {
      const errJson = await response.json();
      if (errJson.details && Array.isArray(errJson.details)) {
        errorDetail = errJson.details.map((d: any) => d.message || d).join(", ") || errJson.error || errorDetail;
      } else {
        errorDetail = errJson.error || errJson.message || errJson.detail || errorDetail;
      }
    } catch (_) {
      errorDetail = response.statusText;
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export const api = {
  get: <T = any>(url: string) => apiRequest<T>(url, { method: "GET" }),
  post: <T = any>(url: string, body?: any) =>
    apiRequest<T>(url, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  put: <T = any>(url: string, body?: any) =>
    apiRequest<T>(url, { method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  patch: <T = any>(url: string, body?: any) =>
    apiRequest<T>(url, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
  delete: <T = any>(url: string) => apiRequest<T>(url, { method: "DELETE" }),
};
