// src/lib/http.js
export const API_URL = "http://localhost:8000"; // tu FastAPI

export async function httpJson(path, { method = "GET", body, token } = {}) {
  console.log("httpJson: llamando a", `${API_URL}${path}`, { method, body, token }); // LOG H

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const msg =
      data?.detail ||
      data?.error ||
      data?.message ||
      `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return data;
}