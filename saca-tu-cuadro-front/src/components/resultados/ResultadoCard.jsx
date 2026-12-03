import { Link } from "react-router-dom";
import { CalendarDays, Check, Crown, MapPin, ShieldCheck } from "lucide-react";
import { TeamCrest } from "../ui/Avatar";
import { ApuestaBadge } from "../ui/Badges";
import { formatFecha } from "../../utils/format";
import { cn } from "../../utils/cn";

function TeamSide({ name, crest, equipoId, score, winner, align = "left" }) {
  const content = (
    <>
      <TeamCrest name={name} src={crest} size="md" />
      <p
        className={cn(
          "mt-1.5 max-w-[120px] truncate text-center text-xs font-bold sm:max-w-[150px] sm:text-sm",
          winner ? "text-brand" : "text-ink"
        )}
      >
        {name}
      </p>
      <span className="mt-0.5 font-display text-lg font-bold leading-none text-ink">
        {score ?? 0}
      </span>
    </>
  );

  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center",
        align === "left" ? "sm:items-start" : "sm:items-end"
      )}
    >
      {equipoId ? (
        <Link
          to={`/equipos/${equipoId}`}
          className="flex flex-col items-center transition hover:opacity-80"
        >
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}

export default function ResultadoCard({ resultado }) {
  const golesRetador = Number(resultado?.golesRetador ?? 0);
  const golesRetado = Number(resultado?.golesRetado ?? 0);
  const ganoRetador = golesRetador > golesRetado;
  const ganoRetado = golesRetado > golesRetador;
  const empate = golesRetador === golesRetado;

  return (
    <article className="card overflow-hidden transition-all duration-300 hover:border-line-strong">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 bg-surface-2/45 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-cyan-600 dark:text-cyan-300">
            <Check className="h-3 w-3" />
            Final
          </span>
          <span className="flex items-center gap-1 text-[11px] text-muted">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatFecha(resultado?.fechaPartido)}
          </span>
        </div>
        <ApuestaBadge apuesta={resultado?.apuesta} />
      </div>

      <div className="p-4">
        <div className="flex items-center gap-2 sm:gap-4">
          <TeamSide
            name={resultado?.equipoRetadorNombre || "Equipo retador"}
            crest={resultado?.equipoRetadorEscudo}
            equipoId={resultado?.equipoRetadorId}
            score={golesRetador}
            winner={ganoRetador}
          />

          <div className="flex w-20 shrink-0 flex-col items-center sm:w-24">
            <span className="font-display text-sm font-bold text-muted">VS</span>
            <span
              className={cn(
                "mt-1 flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em]",
                empate
                  ? "bg-slate-500/12 text-slate-600 dark:text-slate-300"
                  : "bg-emerald-500/12 text-emerald-600 dark:text-emerald-300"
              )}
            >
              {empate ? (
                "Empate"
              ) : (
                <>
                  <Crown className="h-3 w-3" />
                  {ganoRetador
                    ? resultado?.equipoRetadorNombre || "Retador"
                    : resultado?.equipoRetadoNombre || "Retado"}
                </>
              )}
            </span>
          </div>

          <TeamSide
            name={resultado?.equipoRetadoNombre || "Equipo retado"}
            crest={resultado?.equipoRetadoEscudo}
            equipoId={resultado?.equipoRetadoId}
            score={golesRetado}
            winner={ganoRetado}
            align="right"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line/60 pt-3 text-[11px] text-muted">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {resultado?.cancha || "Cancha por definir"}
          </span>
          <span className="flex items-center gap-1 font-semibold text-brand">
            <ShieldCheck className="h-3.5 w-3.5" />
            Resultado guardado
          </span>
        </div>
      </div>
    </article>
  );
}
