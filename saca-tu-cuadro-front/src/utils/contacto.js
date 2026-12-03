import { apuestaLabel, formatFecha } from "./format";

export function normalizeWhatsAppPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("51") && digits.length >= 11) return digits;
  if (digits.length === 9) return `51${digits}`;
  return digits;
}

export function buildWhatsAppMessage(
  reto,
  { usuario, teamName, rivalName } = {}
) {
  if (!reto) return "";

  const retador = reto.equipoRetadorNombre || "Equipo retador";
  const retado = reto.equipoRetadoNombre || "Equipo retado";
  const myTeam = teamName || retador;
  const rival = rivalName || retado;
  const lines = [
    `Hola, soy ${usuario?.apodo || usuario?.nombre || "el capitán"} de ${myTeam}.`,
    `Te escribo por el reto de Saca tu Cuadro entre ${myTeam} y ${rival}.`,
    reto.fechaPartido ? `Fecha: ${formatFecha(reto.fechaPartido)}` : null,
    reto.cancha ? `Cancha: ${reto.cancha}` : null,
    reto.apuesta ? `Apuesta: ${apuestaLabel(reto.apuesta)}` : null,
    "¿Confirmamos los últimos detalles del partido?",
  ].filter(Boolean);

  return lines.join("\n");
}

export function whatsappContactLink(reto, options = {}) {
  const message = buildWhatsAppMessage(reto, options);
  const target = normalizeWhatsAppPhone(options.phone);
  return target
    ? `https://wa.me/${target}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
}
