import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Crown,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldPlus,
  Swords,
  Users,
} from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/Field";
import EquipoCard from "../components/equipos/EquipoCard";
import CrearEquipoModal from "../components/equipos/CrearEquipoModal";
import UnirseEquipoModal from "../components/equipos/UnirseEquipoModal";
import { EmptyState, ErrorState, SkeletonCard } from "../components/ui/States";
import { getEquipos } from "../api/equipos";
import { getApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { cn } from "../utils/cn";

export default function Equipos() {
  const { userId } = useAuth();
  const { error: toastError } = useToast();
  const [equipos, setEquipos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState("TODOS");
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError("");
      try {
        const data = await getEquipos();
        setEquipos(data);
      } catch (err) {
        const apiError = getApiError(err);
        setError(apiError.message);
        if (silent) toastError(apiError.message, "No se pudo actualizar");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toastError]
  );

  useEffect(() => {
    load();
  }, [load]);

  const myTeams = useMemo(
    () =>
      equipos.filter(
        (equipo) => userId && String(equipo.capitanId) === String(userId)
      ),
    [equipos, userId]
  );

  const filtered = useMemo(() => {
    const base = scope === "MIOS" ? myTeams : equipos;
    const term = search.trim().toLowerCase();
    if (!term) return base;
    return base.filter((equipo) =>
      [equipo.nombre, equipo.zonaHabitual, equipo.capitanApodo]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [equipos, myTeams, scope, search]);

  const handleCreated = (equipo) => {
    load(true);
    if (equipo?.id) {
      setScope("TODOS");
    }
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Tus cuadros"
        title="Equipos"
        description="Crea tu equipo, únete con un código y administra el plantel que saldrá a la cancha."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setJoinOpen(true)}>
              <KeyIcon />
              Unirme
            </Button>
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Crear equipo
            </Button>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand/12 text-brand">
            <Shield className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-ink">
              {equipos.length}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Equipos registrados
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/12 text-gold">
            <Crown className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold leading-none text-ink">
              {myTeams.length}
              <span className="text-sm font-semibold text-muted"> / 3</span>
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Equipos que capitaneas
            </p>
          </div>
        </div>
        <Link
          to="/retos"
          className="card card-hover flex items-center gap-3 p-4"
        >
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/12 text-accent">
            <Swords className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="font-display text-sm font-bold leading-tight text-ink">
              Buscar rival
            </p>
            <p className="mt-0.5 text-[11px] text-muted">
              Lanza un reto desde tus equipos
            </p>
          </div>
          <RefreshCw className="hidden h-4 w-4 text-muted" />
        </Link>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5 rounded-xl border border-line bg-surface/50 p-1">
          <button
            type="button"
            onClick={() => setScope("TODOS")}
            className={cn(
              "rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition",
              scope === "TODOS"
                ? "bg-brand/12 text-brand"
                : "text-muted hover:text-ink"
            )}
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setScope("MIOS")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition",
              scope === "MIOS"
                ? "bg-brand/12 text-brand"
                : "text-muted hover:text-ink"
            )}
          >
            <Crown className="h-3.5 w-3.5" />
            Mis equipos
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              placeholder="Buscar equipo, zona o capitán..."
              className="pl-9"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Buscar equipos"
            />
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => load(true)}
            loading={refreshing}
            aria-label="Actualizar equipos"
          >
            {!refreshing && <RefreshCw className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <SkeletonCard key={index} className="h-44" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => load()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={scope === "MIOS" ? Crown : ShieldPlus}
          title={
            search
              ? "Sin resultados"
              : scope === "MIOS"
                ? "Aún no capitaneas ningún equipo"
                : "Todavía no hay equipos"
          }
          description={
            search
              ? "No encontramos equipos con esa búsqueda."
              : scope === "MIOS"
                ? "Crea tu primer cuadro o pide un código de invitación para unirte a uno existente."
                : "Sé el primero en registrar un equipo en Saca tu Cuadro."
          }
          action={
            search ? (
              <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
                Limpiar búsqueda
              </Button>
            ) : (
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                <Plus className="h-4 w-4" />
                Crear equipo
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((equipo, index) => (
            <div
              key={equipo.id ?? index}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
            >
              <EquipoCard
                equipo={equipo}
                isCaptain={
                  Boolean(userId) && String(equipo.capitanId) === String(userId)
                }
              />
            </div>
          ))}
        </div>
      )}

      <CrearEquipoModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreated}
      />
      <UnirseEquipoModal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        onJoined={() => load(true)}
      />
    </div>
  );
}

function KeyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
    </svg>
  );
}
