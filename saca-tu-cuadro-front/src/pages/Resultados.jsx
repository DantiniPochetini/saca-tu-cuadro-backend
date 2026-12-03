import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ClipboardList,
  Minus,
  RefreshCw,
  Search,
  ShieldCheck,
  Swords,
  Trash2,
  Trophy,
  XCircle,
} from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/Field";
import ResultadoCard from "../components/resultados/ResultadoCard";
import { EmptyState, ErrorState, SkeletonCard } from "../components/ui/States";
import { getEquipos } from "../api/equipos";
import { getRetosEquipo } from "../api/retos";
import { getApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  guardarResultados,
  leerResultados,
  limpiarResultados,
} from "../utils/resultados";
import { formatNumber } from "../utils/format";
import { cn } from "../utils/cn";

export default function Resultados() {
  const { userId } = useAuth();
  const { success, error: toastError, info } = useToast();

  const [equipos, setEquipos] = useState([]);
  const [resultados, setResultados] = useState(leerResultados);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [scope, setScope] = useState("MIS");
  const [search, setSearch] = useState("");

  const load = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError("");

      try {
        const equiposData = await getEquipos();
        setEquipos(equiposData);

        const myTeamIds = equiposData
          .filter(
            (equipo) => userId && String(equipo.capitanId) === String(userId)
          )
          .map((equipo) => equipo.id);

        const retosResults = await Promise.allSettled(
          myTeamIds.map((teamId) => getRetosEquipo(teamId))
        );

        const retos = retosResults
          .filter((result) => result.status === "fulfilled")
          .flatMap((result) => result.value);

        if (retos.length > 0) {
          guardarResultados(retos);
          setResultados(leerResultados());
        }
      } catch (err) {
        const apiError = getApiError(err);
        setError(apiError.message);
        if (silent) toastError(apiError.message, "No se pudo actualizar");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [userId, toastError]
  );

  useEffect(() => {
    load();
  }, [load]);

  const myTeamIds = useMemo(
    () =>
      new Set(
        equipos
          .filter(
            (equipo) => userId && String(equipo.capitanId) === String(userId)
          )
          .map((equipo) => String(equipo.id))
      ),
    [equipos, userId]
  );

  const misResultados = useMemo(
    () =>
      resultados.filter(
        (resultado) =>
          myTeamIds.has(String(resultado.equipoRetadorId)) ||
          myTeamIds.has(String(resultado.equipoRetadoId))
      ),
    [resultados, myTeamIds]
  );

  const base = scope === "MIS" ? misResultados : resultados;

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return base;
    return base.filter((resultado) =>
      [
        resultado.equipoRetadorNombre,
        resultado.equipoRetadoNombre,
        resultado.cancha,
        resultado.apuesta,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [base, search]);

  const stats = useMemo(() => {
    let victorias = 0;
    let empates = 0;
    let derrotas = 0;

    misResultados.forEach((resultado) => {
      const esRetador = myTeamIds.has(String(resultado.equipoRetadorId));
      const esRetado = myTeamIds.has(String(resultado.equipoRetadoId));
      if (esRetador === esRetado) return;

      const misGoles = esRetador
        ? Number(resultado.golesRetador ?? 0)
        : Number(resultado.golesRetado ?? 0);
      const rivalGoles = esRetador
        ? Number(resultado.golesRetado ?? 0)
        : Number(resultado.golesRetador ?? 0);

      if (misGoles > rivalGoles) victorias += 1;
      else if (misGoles === rivalGoles) empates += 1;
      else derrotas += 1;
    });

    return { victorias, empates, derrotas };
  }, [misResultados, myTeamIds]);

  const handleClear = () => {
    if (
      !window.confirm(
        "¿Borrar el historial de resultados guardado en este dispositivo? El backend conserva los resultados oficiales."
      )
    ) {
      return;
    }
    setResultados(limpiarResultados());
    info("Historial local eliminado.");
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Historial de partidos"
        title="Resultados"
        description="Cada partido finalizado se guarda en este dispositivo. Consulta marcadores, ganadores y estadísticas de tus cuadros."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => load(true)}
              loading={refreshing}
            >
              {!refreshing && <RefreshCw className="h-4 w-4" />}
              Actualizar
            </Button>
            {resultados.length > 0 && (
              <Button variant="ghost" size="sm" onClick={handleClear}>
                <Trash2 className="h-4 w-4" />
                Limpiar historial
              </Button>
            )}
          </>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/12 text-brand">
            <ClipboardList className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {formatNumber(base.length)}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Partidos guardados
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/12 text-emerald-500">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {stats.victorias}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Victorias
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/12 text-amber-500">
            <Minus className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {stats.empates}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Empates
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-500/12 text-rose-500">
            <XCircle className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {stats.derrotas}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Derrotas
            </p>
          </div>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-line bg-surface/50 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5 rounded-xl border border-line bg-surface/50 p-1">
          <button
            type="button"
            onClick={() => setScope("MIS")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition",
              scope === "MIS"
                ? "bg-brand/12 text-brand"
                : "text-muted hover:text-ink"
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Mis equipos
          </button>
          <button
            type="button"
            onClick={() => setScope("TODOS")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition",
              scope === "TODOS"
                ? "bg-brand/12 text-brand"
                : "text-muted hover:text-ink"
            )}
          >
            <Trophy className="h-3.5 w-3.5" />
            Todos
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            placeholder="Buscar equipo o cancha..."
            className="pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Buscar resultados"
          />
        </div>
      </div>

      {error && !loading && resultados.length > 0 && (
        <div className="mb-4 rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-xs text-amber-700 dark:text-amber-200">
          {error} Mostrando el historial guardado en este dispositivo.
        </div>
      )}

      {loading ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonCard key={index} className="h-44" />
          ))}
        </div>
      ) : error && resultados.length === 0 ? (
        <ErrorState message={error} onRetry={() => load()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Swords}
          title={
            search
              ? "Sin resultados"
              : scope === "MIS"
                ? "Aún no tienes partidos finalizados"
                : "Todavía no hay resultados guardados"
          }
          description={
            search
              ? "No encontramos partidos con esa búsqueda."
              : "Cuando un reto se cierre con la doble confirmación del marcador, aparecerá aquí automáticamente."
          }
          action={
            search ? (
              <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
                Limpiar búsqueda
              </Button>
            ) : (
              <Button as={Link} to="/retos" size="sm">
                <Swords className="h-4 w-4" />
                Ir a retos
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((resultado, index) => (
            <div
              key={resultado.id ?? index}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
            >
              <ResultadoCard resultado={resultado} />
            </div>
          ))}
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 rounded-xl border border-line bg-surface/50 px-4 py-3 text-[11px] leading-snug text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        Los resultados finalizados se guardan en <b>localStorage</b> de este
        dispositivo y también se envían al backend. El ranking oficial siempre se
        calcula con la información del servidor.
      </p>
    </div>
  );
}
