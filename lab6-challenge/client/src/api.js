let accessToken = null;
let refreshPromise = null;

export function setAccessToken(token) {
  accessToken = token;
}

async function parseResponse(res) {
  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.error?.message ?? "Request failed.");
    error.status = res.status;
    error.details = data.error?.details;
    throw error;
  }
  return data;
}

async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const res = await fetch("/api/auth/refresh", { method: "POST" });
      const data = await parseResponse(res);
      accessToken = data.token;
      return data;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function send(path, { method, body }) {
  const hasBody = body !== undefined;
  const headers = {};
  if (hasBody) headers["Content-Type"] = "application/json";
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  return fetch(path, {
    method,
    headers,
    body: hasBody ? JSON.stringify(body) : undefined
  });
}

export async function api(path, { method = "GET", body } = {}) {
  if (path === "/api/auth/refresh") {
    return refreshAccessToken();
  }

  let res = await send(path, { method, body });
  const publicAuthRoute = [
    "/api/auth/login",
    "/api/auth/register",
    "/api/auth/logout"
  ].includes(path);

  if (res.status === 401 && !publicAuthRoute) {
    try {
      await refreshAccessToken();
    } catch {
      accessToken = null;
      return parseResponse(res);
    }
    res = await send(path, { method, body });
  }

  return parseResponse(res);
}
