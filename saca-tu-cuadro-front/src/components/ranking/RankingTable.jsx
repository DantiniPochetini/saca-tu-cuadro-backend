import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { TeamCrest } from "../ui/Avatar";
import { RangoBadge } from "../ui/Badges";
import { formatNumber } from "../../utils/format";
import { cn } from "../../utils/cn";

function PosBadge({ position }) {
  const tone =
    position === 1
      ? "bg-yellow-400/15 text-yellow-600 dark:text-yellow-300 ring-yellow-400/30"
      : position === 2
        ? "bg-slate-400/15 text-slate-600 dark:text-slate-200 ring-slate-400/30"
        : position === 3
          ? "bg-amber-600/15 text-amber-700 dark:text-amber-300 ring-amber-600/30"
          : "bg-surface-2 text-muted ring-line";

  return (
    <span
      className={cn(
        "grid h-7 w-7 place-items-center rounded-lg text-xs font-bold ring-1",
        tone
      )}
    >
      {position}
    </span>
  );
}

export default function RankingTable({ items, highlightTeamId }) {
  return (
    <>
      <div className="card hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface-2/60 text-[10px] uppercase tracking-[0.14em] text-muted">
                <th className="px-4 py-3 font-bold">#</th>
                <th className="px-4 py-3 font-bold">Equipo</th>
                <th className="px-4 py-3 font-bold">Rango</th>
                <th className="px-3 py-3 text-center font-bold">PJ</th>
                <th className="px-3 py-3 text-center font-bold">V</th>
                <th className="px-3 py-3 text-center font-bold">E</th>
                <th className="px-3 py-3 text-center font-bold">D</th>
                <th className="px-4 py-3 text-right font-bold">Puntos</th>
                <th className="w-8 px-2 py-3" />
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => {
                const position = item.posicion || index + 1;
                const isMine =
                  highlightTeamId && String(item.equipoId) === String(highlightTeamId);
                return (
                  <tr
                    key={item.equipoId ?? item.id ?? index}
                    className={cn(
                      "group border-b border-line/60 text-sm transition-colors last:border-0 hover:bg-surface-2/60",
                      isMine && "bg-brand/[0.06]"
                    )}
                  >
                    <td className="px-4 py-3">
                      <PosBadge position={position} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <TeamCrest equipo={item} size="sm" />
                        <div className="min-w-0">
                          <p className="flex items-center gap-2 truncate font-semibold text-ink">
                            {item.nombre || "Equipo"}
                            {isMine && (
                              <span className="rounded-md bg-brand/12 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-brand">
                                Tu equipo
                              </span>
                            )}
                          </p>
                          <p className="truncate text-[11px] text-muted">
                            {item.zonaHabitual || "Zona por definir"} ·{" "}
                            {item.capitanApodo || "Capitán por definir"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <RangoBadge rango={item.rango} size="sm" />
                    </td>
                    <td className="px-3 py-3 text-center font-medium text-muted">
                      {item.partidosJugados}
                    </td>
                    <td className="px-3 py-3 text-center font-medium text-emerald-500">
                      {item.victorias}
                    </td>
                    <td className="px-3 py-3 text-center font-medium text-muted">
                      {item.empates}
                    </td>
                    <td className="px-3 py-3 text-center font-medium text-rose-500/80">
                      {item.derrotas}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-display text-base font-bold text-ink">
                        {formatNumber(item.puntos)}
                      </span>
                    </td>
                    <td className="px-2 py-3">
                      <Link
                        to={`/equipos/${item.equipoId}`}
                        className="grid h-7 w-7 place-items-center rounded-lg text-muted opacity-0 transition hover:bg-surface-2 hover:text-brand group-hover:opacity-100"
                        aria-label={`Ver ${item.nombre}`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-2.5 md:hidden">
        {items.map((item, index) => {
          const position = item.posicion || index + 1;
          const isMine =
            highlightTeamId && String(item.equipoId) === String(highlightTeamId);
          return (
            <Link
              key={item.equipoId ?? item.id ?? index}
              to={`/equipos/${item.equipoId}`}
              className={cn(
                "card card-hover block p-3.5",
                isMine && "border-brand/40 bg-brand/[0.05]"
              )}
            >
              <div className="flex items-center gap-3">
                <PosBadge position={position} />
                <TeamCrest equipo={item} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ink">
                    {item.nombre || "Equipo"}
                  </p>
                  <p className="truncate text-[11px] text-muted">
                    {item.zonaHabitual || "Zona por definir"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-bold leading-none text-ink">
                    {formatNumber(item.puntos)}
                  </p>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
                    pts
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-line/70 pt-2.5">
                <RangoBadge rango={item.rango} size="sm" />
                <div className="flex gap-3 text-[11px] text-muted">
                  <span>
                    <b className="text-ink">{item.partidosJugados}</b> PJ
                  </span>
                  <span className="text-emerald-500">
                    <b>{item.victorias}</b> V
                  </span>
                  <span>
                    <b className="text-ink">{item.empates}</b> E
                  </span>
                  <span className="text-rose-500/80">
                    <b>{item.derrotas}</b> D
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
