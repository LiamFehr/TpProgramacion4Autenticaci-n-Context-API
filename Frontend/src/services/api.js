import { httpJson, API_URL } from "../lib/http.js";

/**
 * Registra un nuevo usuario
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<{id: number, email: string}>}
 */
export async function register(email, password) {
  const body = { email: email.trim(), password };
  console.log("api.register: enviando body:", body);
  return await httpJson("/auth/register", {
    method: "POST",
    body,
  });
}

/**
 * Inicia sesión y obtiene el token
 * @param {string} email 
 * @param {string} password 
 * @returns {Promise<{access_token: string, token_type: string}>}
 */
export async function login(email, password) {
  return await httpJson("/auth/login", {
    method: "POST",
    body: { email, password },
  });
}

/**
 * Obtiene la información del usuario autenticado
 * @param {string} token 
 * @returns {Promise<{id: number, email: string}>}
 */
export async function getMe(token) {
  return await httpJson("/me", {
    method: "GET",
    token,
  });
}

