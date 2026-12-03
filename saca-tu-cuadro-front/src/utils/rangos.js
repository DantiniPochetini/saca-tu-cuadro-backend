export const RANGOS = [
  {
    value: "BRONCE",
    label: "Bronce",
    className:
      "border-amber-600/35 bg-gradient-to-r from-amber-700/20 to-amber-500/10 text-amber-700 dark:text-amber-300",
    dot: "bg-amber-500",
    ring: "ring-amber-500/30",
    glow: "shadow-[0_10px_35px_-16px_rgba(245,158,11,0.75)]",
  },
  {
    value: "PLATA",
    label: "Plata",
    className:
      "border-slate-400/35 bg-gradient-to-r from-slate-400/20 to-slate-300/10 text-slate-600 dark:text-slate-200",
    dot: "bg-slate-400",
    ring: "ring-slate-400/30",
    glow: "shadow-[0_10px_35px_-16px_rgba(148,163,184,0.8)]",
  },
  {
    value: "ORO",
    label: "Oro",
    className:
      "border-yellow-500/40 bg-gradient-to-r from-yellow-500/20 to-amber-300/10 text-yellow-700 dark:text-yellow-300",
    dot: "bg-yellow-400",
    ring: "ring-yellow-400/30",
    glow: "shadow-[0_10px_35px_-16px_rgba(250,204,21,0.85)]",
  },
  {
    value: "DIAMANTE",
    label: "Diamante",
    className:
      "border-cyan-400/40 bg-gradient-to-r from-cyan-400/20 to-sky-400/10 text-cyan-700 dark:text-cyan-300",
    dot: "bg-cyan-400",
    ring: "ring-cyan-400/30",
    glow: "shadow-[0_10px_35px_-16px_rgba(34,211,238,0.9)]",
  },
];

export function rangoMeta(value) {
  const key = String(value || "").toUpperCase();
  return RANGOS.find((rango) => rango.value === key) || RANGOS[0];
}
