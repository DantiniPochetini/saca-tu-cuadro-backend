import client from "./client";
import { normalizeUsuario, unwrapData } from "../utils/data";

export async function loginRequest(email, password) {
  const { data } = await client.post("/auth/login", { email, password });
  const payload = unwrapData(data);
  const rawUser = payload?.usuario || payload?.user || payload;
  return normalizeUsuario(rawUser);
}

export async function updatePerfilRequest(id, payload) {
  const { data } = await client.put(`/auth/usuarios/${id}`, payload);
  const result = unwrapData(data);
  const rawUser = result?.usuario || result?.user || result;
  return normalizeUsuario(rawUser);
}

export async function registerRequest(payload) {
  const { data } = await client.post("/auth/register", payload);
  const result = unwrapData(data);
  const rawUser = result?.usuario || result?.user || result;
  const user = normalizeUsuario(rawUser);

  if (!user.id && !user.email) {
    return { ...normalizeUsuario(payload), id: null };
  }

  return user;
}
