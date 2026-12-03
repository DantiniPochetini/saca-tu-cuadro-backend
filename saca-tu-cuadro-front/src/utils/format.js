export function formatFecha(value, withTime = true) {
  if (!value) return "Fecha por definir";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("es-PE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  })
    .format(date)
    .replace(",", " ·");
}

export function formatFechaInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}

export function toBackendDate(localValue) {
  if (!localValue) return null;
  const date = new Date(localValue);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function initials(name = "") {
  const clean = String(name).trim();
  if (!clean) return "ST";
  return clean
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0";
  return new Intl.NumberFormat("es-PE").format(number);
}

export const APUESTAS = {
  CINCUENTA_CINCUENTA: "50 / 50",
  PERDEDOR_PAGA: "Pierde y paga",
  GANADOR_PAGA: "Gana y paga",
};

export function apuestaLabel(value) {
  return APUESTAS[String(value || "").toUpperCase()] || value || "Por definir";
}

export const POSICIONES = [
  { value: "ARQUERO", label: "Arquero" },
  { value: "DEFENSA", label: "Defensa" },
  { value: "MEDIO", label: "Mediocampista" },
  { value: "DELANTERO", label: "Delantero" },
];

export function posicionLabel(value) {
  const key = String(value || "").toUpperCase();
  return POSICIONES.find((item) => item.value === key)?.label || value || "Jugador";
}

export function estadoRetoMeta(value) {
  const estado = String(value || "PENDIENTE").toUpperCase();
  const map = {
    PENDIENTE: {
      label: "Pendiente",
      className:
        "bg-amber-500/12 text-amber-600 dark:text-amber-300 border-amber-500/30",
    },
    ACEPTADO: {
      label: "Aceptado",
      className:
        "bg-emerald-500/12 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
    },
    RECHAZADO: {
      label: "Rechazado",
      className: "bg-rose-500/12 text-rose-600 dark:text-rose-300 border-rose-500/30",
    },
    FINALIZADO: {
      label: "Finalizado",
      className: "bg-cyan-500/12 text-cyan-600 dark:text-cyan-300 border-cyan-500/30",
    },
    CANCELADO: {
      label: "Cancelado",
      className:
        "bg-slate-500/12 text-slate-600 dark:text-slate-300 border-slate-500/30",
    },
  };
  return map[estado] || map.PENDIENTE;
}

export function isFutureDate(value) {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.getTime() > Date.now();
}
