import client from "./client";
import { unwrapData } from "../utils/data";

export async function registrarMarcador(retoId, payload) {
  const { data } = await client.post(`/partidos/${retoId}/marcador`, payload);
  const result = unwrapData(data) || {};
  const partido = result.partido || result;

  return {
    partidoId: partido?.id ?? null,
    retoId: partido?.retoId ?? retoId,
    golesRetador: partido?.golesRetador ?? null,
    golesRetado: partido?.golesRetado ?? null,
    confirmadoRetador: Boolean(
      partido?.confirmadoPorRetador ?? partido?.confirmadoRetador
    ),
    confirmadoRetado: Boolean(
      partido?.confirmadoPorRetado ?? partido?.confirmadoRetado
    ),
    finalizado: Boolean(
      result?.finalizado ??
        partido?.finalizado ??
        result?.estado === "FINALIZADO"
    ),
    mensaje: result?.mensaje || result?.message || null,
    raw: result,
  };
}
