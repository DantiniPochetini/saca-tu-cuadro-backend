import { Gem, Medal, Trophy } from "lucide-react";
import { cn } from "../../utils/cn";
import { rangoMeta } from "../../utils/rangos";
import { estadoRetoMeta, apuestaLabel, posicionLabel } from "../../utils/format";

const RANGO_ICONS = {
  BRONCE: Medal,
  PLATA: Medal,
  ORO: Trophy,
  DIAMANTE: Gem,
};

export function RangoBadge({ rango, size = "md", className, showIcon = true }) {
  const meta = rangoMeta(rango);
  const Icon = RANGO_ICONS[meta.value] || Medal;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-bold uppercase tracking-[0.14em]",
        size === "sm" ? "px-2 py-0.5 text-[9px]" : "px-2.5 py-1 text-[10px]",
        meta.className,
        className
      )}
    >
      {showIcon && <Icon className={size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"} />}
      {meta.label}
    </span>
  );
}

export function EstadoBadge({ estado, className }) {
  const meta = estadoRetoMeta(estado);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]",
        meta.className,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}

export function ApuestaBadge({ apuesta, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-gold/30 bg-gold/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-gold",
        className
      )}
    >
      {apuestaLabel(apuesta)}
    </span>
  );
}

export function PosicionBadge({ posicion, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-accent",
        className
      )}
    >
      {posicionLabel(posicion)}
    </span>
  );
}
