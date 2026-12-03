import client from "./client";
import { normalizeEquipo, normalizeMiembro, toList, unwrapData } from "../utils/data";

export async function getEquipos() {
  const { data } = await client.get("/equipos");
  return toList(data).map(normalizeEquipo);
}

export async function crearEquipo(payload) {
  const { data } = await client.post("/equipos", payload);
  return normalizeEquipo(unwrapData(data));
}

export async function unirseAEquipo(codigoInvitacion, usuarioId) {
  const { data } = await client.post("/equipos/unirse", {
    codigoInvitacion,
    usuarioId,
  });
  return normalizeEquipo(unwrapData(data));
}

export async function getMiembrosEquipo(equipoId) {
  const { data } = await client.get(`/equipos/${equipoId}/miembros`);
  return toList(data).map(normalizeMiembro);
}
