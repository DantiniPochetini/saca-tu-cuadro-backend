import client from "./client";
import { normalizeReto, toList, unwrapData } from "../utils/data";

export async function getRetosEquipo(equipoId) {
  const { data } = await client.get(`/retos/equipo/${equipoId}`);
  return toList(data).map(normalizeReto);
}

export async function crearReto(payload) {
  const { data } = await client.post("/retos", payload);
  return normalizeReto(unwrapData(data));
}

export async function aceptarReto(retoId, capitanId) {
  const { data } = await client.patch(`/retos/${retoId}/aceptar`, null, {
    params: { capitanId },
  });
  return normalizeReto(unwrapData(data));
}

export async function rechazarReto(retoId, capitanId) {
  const { data } = await client.patch(`/retos/${retoId}/rechazar`, null, {
    params: { capitanId },
  });
  return normalizeReto(unwrapData(data));
}
