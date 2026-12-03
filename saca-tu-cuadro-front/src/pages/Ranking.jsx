import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/Field";
import Podium from "../components/ranking/Podium";
import RankingTable from "../components/ranking/RankingTable";
import { EmptyState, ErrorState, SkeletonCard } from "../components/ui/States";
import { RANGOS, rangoMeta } from "../utils/rangos";
import { formatNumber } from "../utils/format";
import { getRanking } from "../api/ranking";
import { getApiError } from "../api/client";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { cn } from "../utils/cn";

export default function Ranking() {
  const { userId } = useAuth();
  const { error: toastError } = useToast();
  const [rango, setRango] = useState("TODOS");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      else setRefreshing(true);
      setError("");
      try {
        const data = await getRanking(rango === "TODOS" ? null : rango);
        setItems(data);
      } catch (err) {
        const apiError = getApiError(err);
        setError(apiError.message);
        if (silent) toastError(apiError.message, "No se pudo actualizar");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [rango, toastError]
  );

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return items;
    return items.filter((item) =>
      [item.nombre, item.zonaHabitual, item.capitanApodo]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [items, search]);

  const leader = items[0];
  const maxPoints = items.reduce(
    (max, item) => Math.max(max, Number(item.puntos) || 0),
    0
  );
  const totalPartidos = items.reduce(
    (total, item) => total + (Number(item.partidosJugados) || 0),
    0
  );

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Clasificación oficial"
        title="Ranking del barrio"
        description="Cada victoria suma. Mira quién manda en la cancha y cuánto falta para alcanzar el siguiente rango."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => load(true)}
            loading={refreshing}
          >
            {!refreshing && <RefreshCw className="h-4 w-4" />}
            Actualizar
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/12 text-brand">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {items.length}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Equipos
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/12 text-gold">
            <Trophy className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold leading-tight text-ink">
              {leader?.nombre || "Sin líder"}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Líder actual
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/12 text-accent">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {formatNumber(maxPoints)}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Máx. puntos
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-surface-2 text-muted ring-1 ring-line">
            <Shield className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {formatNumber(totalPartidos)}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Partidos jugados
            </p>
          </div>
        </div>
      </div>

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 py-1">
          <button
            type="button"
            onClick={() => setRango("TODOS")}
            className={cn(
              "shrink-0 rounded-xl border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.1em] transition-all",
              rango === "TODOS"
                ? "border-brand/40 bg-brand/12 text-brand"
                : "border-line bg-surface/50 text-muted hover:border-line-strong hover:text-ink"
            )}
          >
            Todos
          </button>
          {RANGOS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setRango(item.value)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.1em] transition-all",
                rango === item.value
                  ? cn(item.className, "shadow-sm")
                  : "border-line bg-surface/50 text-muted hover:border-line-strong hover:text-ink"
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", item.dot)} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input
            placeholder="Buscar equipo, zona o capitán..."
            className="pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Buscar en el ranking"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <SkeletonCard className="h-56" />
            <SkeletonCard className="h-64" />
            <SkeletonCard className="h-56" />
          </div>
          <SkeletonCard className="h-40" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => load()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Trophy}
          title={search ? "Sin resultados" : "Todavía no hay ranking"}
          description={
            search
              ? "No encontramos equipos con esa búsqueda. Prueba con otro nombre o zona."
              : "Cuando se registren los primeros partidos, los equipos aparecerán aquí."
          }
          action={
            search ? (
              <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
                Limpiar búsqueda
              </Button>
            ) : (
              <Button as={Link} to="/equipos" size="sm">
                Explorar equipos
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-6">
          {!search && (
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-ink">
                  {rango === "TODOS"
                    ? "Podio general"
                    : `Podio ${rangoMeta(rango).label}`}
                </h2>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-muted">
                  <ArrowUpRight className="h-3.5 w-3.5 text-brand" />
                  Top {Math.min(3, filtered.length)}
                </span>
              </div>
              <Podium items={filtered} />
            </section>
          )}

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">
                Tabla completa
              </h2>
              <span className="text-[11px] font-medium text-muted">
                {filtered.length} equipo{filtered.length === 1 ? "" : "s"}
                {userId ? " · PJ / V / E / D" : ""}
              </span>
            </div>
            <RankingTable items={filtered} />
          </section>
        </div>
      )}
    </div>
  );
}
