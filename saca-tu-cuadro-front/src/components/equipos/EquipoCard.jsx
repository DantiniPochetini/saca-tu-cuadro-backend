import { Link } from "react-router-dom";
import { ArrowUpRight, Crown, MapPin, Users } from "lucide-react";
import { TeamCrest } from "../ui/Avatar";
import { cn } from "../../utils/cn";

export default function EquipoCard({ equipo, isCaptain = false }) {
  return (
    <Link
      to={`/equipos/${equipo.id}`}
      className={cn(
        "card card-hover group relative block overflow-hidden p-4",
        isCaptain && "border-brand/35"
      )}
    >
      <span className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-brand/10 blur-2xl transition-opacity group-hover:opacity-100 sm:opacity-0" />

      <div className="flex items-start gap-3">
        <TeamCrest equipo={equipo} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate font-display text-base font-bold text-ink">
              {equipo.nombre || "Equipo sin nombre"}
            </h3>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand" />
          </div>
          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
            <MapPin className="h-3 w-3 shrink-0" />
            {equipo.zonaHabitual || "Zona por definir"}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {isCaptain ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-brand">
                <Crown className="h-3 w-3" />
                Tu equipo
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                Equipo
              </span>
            )}
            {equipo.estado && (
              <span className="inline-flex items-center rounded-full border border-line bg-surface-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-muted">
                {equipo.estado}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3 text-xs">
        <span className="flex min-w-0 items-center gap-1.5 text-muted">
          <Crown className="h-3.5 w-3.5 text-gold" />
          <span className="truncate">
            <span className="font-semibold text-ink/85">
              {equipo.capitanApodo || "Capitán"}
            </span>
          </span>
        </span>
        {equipo.totalMiembros > 0 ? (
          <span className="flex items-center gap-1 text-muted">
            <Users className="h-3.5 w-3.5" />
            {equipo.totalMiembros}
          </span>
        ) : (
          <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-brand">
            Ver plantel
          </span>
        )}
      </div>
    </Link>
  );
}
