import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  RefreshCw,
  Shield,
  Swords,
  Trophy,
} from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import { Select } from "../components/ui/Field";
import RetoCard from "../components/retos/RetoCard";
import CrearRetoModal from "../components/retos/CrearRetoModal";
import MarcadorModal from "../components/retos/MarcadorModal";
import { EmptyState, ErrorState, SkeletonCard } from "../components/ui/States";
import { TeamCrest } from "../components/ui/Avatar";
import { getEquipos } from "../api/equipos";
import { getRetosEquipo, aceptarReto, rechazarReto } from "../api/retos";
import { getApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatNumber } from "../utils/format";
import { guardarResultado, guardarResultados } from "../utils/resultados";
import { cn } from "../utils/cn";

const FILTERS = [
  { value: "TODOS", label: "Todos" },
  { value: "PENDIENTE", label: "Pendientes" },
  { value: "ACEPTADO", label: "Aceptados" },
  { value: "FINALIZADO", label: "Finalizados" },
  { value: "RECHAZADO", label: "Rechazados" },
];

export default function Retos() {
  const { userId } = useAuth();
  const { success, error: toastError, info } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [equipos, setEquipos] = useState([]);
  const [loadingEquipos, setLoadingEquipos] = useState(true);
  const [equiposError, setEquiposError] = useState("");

  const [selectedTeamId, setSelectedTeamId] = useState("");
  const [retos, setRetos] = useState([]);
  const [loadingRetos, setLoadingRetos] = useState(false);
  const [retosError, setRetosError] = useState("");

  const [filter, setFilter] = useState("TODOS");
  const [createOpen, setCreateOpen] = useState(false);
  const [marcadorReto, setMarcadorReto] = useState(null);
  const [actionId, setActionId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [confirmadosLocales, setConfirmadosLocales] = useState({});

  const rivalParam = searchParams.get("rival");
  const equipoParam = searchParams.get("equipo");
  const autoOpened = useRef(false);

  const loadEquipos = useCallback(async () => {
    setLoadingEquipos(true);
    setEquiposError("");
    try {
      const data = await getEquipos();
      setEquipos(data);
    } catch (error) {
      const apiError = getApiError(error);
      setEquiposError(apiError.message);
    } finally {
      setLoadingEquipos(false);
    }
  }, []);

  useEffect(() => {
    loadEquipos();
  }, [loadEquipos]);

  const ownTeams = useMemo(
    () =>
      equipos.filter(
        (equipo) => userId && String(equipo.capitanId) === String(userId)
      ),
    [equipos, userId]
  );

  const otherTeams = useMemo(() => {
    const ownIds = new Set(ownTeams.map((team) => String(team.id)));
    return equipos.filter((team) => !ownIds.has(String(team.id)));
  }, [equipos, ownTeams]);

  const teamMap = useMemo(() => {
    const map = {};
    equipos.forEach((team) => {
      map[team.id] = team;
    });
    return map;
  }, [equipos]);

  useEffect(() => {
    if (loadingEquipos || selectedTeamId || equipos.length === 0) return;
    const preferred =
      equipoParam && equipos.some((team) => String(team.id) === String(equipoParam))
        ? equipoParam
        : ownTeams[0]?.id ?? equipos[0]?.id;
    if (preferred) setSelectedTeamId(String(preferred));
  }, [loadingEquipos, selectedTeamId, equipos, equipoParam, ownTeams]);

  useEffect(() => {
    if (autoOpened.current) return;
    if (loadingEquipos || !rivalParam) return;
    if (ownTeams.length === 0) {
      autoOpened.current = true;
      info("Crea un equipo como capitán para poder lanzar retos.");
      return;
    }
    autoOpened.current = true;
    setCreateOpen(true);
  }, [loadingEquipos, rivalParam, ownTeams, info]);

  const loadRetos = useCallback(
    async (silent = false) => {
      if (!selectedTeamId) {
        setRetos([]);
        return;
      }
      if (silent) setRefreshing(true);
      else setLoadingRetos(true);
      setRetosError("");
      try {
        const data = await getRetosEquipo(selectedTeamId);
        setRetos(data);
        guardarResultados(data);
      } catch (error) {
        const apiError = getApiError(error);
        setRetosError(apiError.message);
        if (silent) toastError(apiError.message, "No se pudieron actualizar los retos");
      } finally {
        setLoadingRetos(false);
        setRefreshing(false);
      }
    },
    [selectedTeamId, toastError]
  );

  useEffect(() => {
    loadRetos();
  }, [loadRetos]);

  const selectedTeam = teamMap[selectedTeamId];
  const isSelectedCaptain =
    Boolean(userId) &&
    selectedTeam &&
    String(selectedTeam.capitanId) === String(userId);

  const filtered = useMemo(
    () => (filter === "TODOS" ? retos : retos.filter((reto) => reto.estado === filter)),
    [retos, filter]
  );

  const counts = useMemo(() => {
    const base = { TODOS: retos.length };
    retos.forEach((reto) => {
      base[reto.estado] = (base[reto.estado] || 0) + 1;
    });
    return base;
  }, [retos]);

  const pendingIncoming = useMemo(
    () =>
      retos.filter((reto) => {
        if (reto.estado !== "PENDIENTE") return false;
        const capitan =
          reto.capitanRetadoId ?? teamMap[reto.equipoRetadoId]?.capitanId;
        return String(capitan) === String(userId);
      }).length,
    [retos, teamMap, userId]
  );

  const handleSelectTeam = (event) => {
    setSelectedTeamId(event.target.value);
    setFilter("TODOS");
  };

  const handleAccept = async (reto) => {
    if (!userId) {
      toastError("Vuelve a iniciar sesión para aceptar retos.");
      return;
    }
    setActionId(reto.id);
    try {
      await aceptarReto(reto.id, userId);
      success("¡Reto aceptado! Ya pueden coordinar el partido.");
      await loadRetos(true);
    } catch (error) {
      const apiError = getApiError(error);
      toastError(apiError.message, "No se pudo aceptar el reto");
    } finally {
      setActionId(null);
    }
  };

  const handleReject = async (reto) => {
    if (!userId) {
      toastError("Vuelve a iniciar sesión para rechazar retos.");
      return;
    }
    setActionId(reto.id);
    try {
      await rechazarReto(reto.id, userId);
      info("Reto rechazado. El capitán rival será notificado.");
      await loadRetos(true);
    } catch (error) {
      const apiError = getApiError(error);
      toastError(apiError.message, "No se pudo rechazar el reto");
    } finally {
      setActionId(null);
    }
  };

  const handleMarcadorConfirmed = (result) => {
    if (marcadorReto && !result.finalizado) {
      setConfirmadosLocales((prev) => ({
        ...prev,
        [`${marcadorReto.id}:${userId}`]: true,
      }));
    }
    if (result.finalizado) {
      guardarResultado(result.reto || marcadorReto);
    }
    loadRetos(true);
  };

  const closeCreate = () => {
    setCreateOpen(false);
    if (searchParams.has("rival")) {
      const next = new URLSearchParams(searchParams);
      next.delete("rival");
      setSearchParams(next, { replace: true });
    }
  };

  if (loadingEquipos) {
    return (
      <div className="animate-fade-up">
        <PageHeader
          eyebrow="Retos"
          title="La cancha está lista"
          description="Cargando equipos y retos..."
        />
        <div className="grid gap-3 lg:grid-cols-2">
          <SkeletonCard className="h-52" />
          <SkeletonCard className="h-52" />
          <SkeletonCard className="h-52" />
          <SkeletonCard className="h-52" />
        </div>
      </div>
    );
  }

  if (equiposError) {
    return (
      <div className="animate-fade-up">
        <PageHeader eyebrow="Retos" title="La cancha está lista" />
        <ErrorState message={equiposError} onRetry={loadEquipos} />
      </div>
    );
  }

  if (equipos.length === 0) {
    return (
      <div className="animate-fade-up">
        <PageHeader
          eyebrow="Retos"
          title="La cancha está lista"
          description="Para lanzar o recibir retos primero necesitas un equipo."
        />
        <EmptyState
          icon={Shield}
          title="Todavía no hay equipos"
          description="Crea tu cuadro y sé el primero en retar a los demás equipos del barrio."
          action={
            <Button as={Link} to="/equipos">
              <Plus className="h-4 w-4" />
              Ir a equipos
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Agenda de partidos"
        title="Retos"
        description="Lanza desafíos, acepta rivales y registra el marcador con doble confirmación."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => loadRetos(true)}
              loading={refreshing}
            >
              {!refreshing && <RefreshCw className="h-4 w-4" />}
              Actualizar
            </Button>
            <Button
              size="sm"
              onClick={() => setCreateOpen(true)}
              disabled={ownTeams.length === 0}
              title={
                ownTeams.length === 0
                  ? "Solo los capitanes con equipo pueden lanzar retos"
                  : "Crear reto"
              }
            >
              <Plus className="h-4 w-4" />
              Nuevo reto
            </Button>
          </>
        }
      />

      {ownTeams.length === 0 && (
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/8 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-amber-700 dark:text-amber-200">
            Puedes ver los retos del equipo, pero solo un capitán puede aceptar o
            registrar resultados.
          </p>
          <Button as={Link} to="/equipos" variant="gold" size="sm">
            Crear mi equipo
          </Button>
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-line bg-surface/50 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {selectedTeam ? (
            <TeamCrest equipo={selectedTeam} size="md" />
          ) : (
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-surface-2 text-muted">
              <Shield className="h-5 w-5" />
            </span>
          )}
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
              Equipo seleccionado
            </p>
            <p className="truncate font-display text-sm font-bold text-ink">
              {selectedTeam?.nombre || "Selecciona un equipo"}
            </p>
            {selectedTeam?.zonaHabitual && (
              <p className="flex items-center gap-1 truncate text-[11px] text-muted">
                <MapPin className="h-3 w-3" />
                {selectedTeam.zonaHabitual}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isSelectedCaptain && (
            <span className="hidden rounded-full border border-brand/30 bg-brand/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-brand sm:inline-flex">
              Eres capitán
            </span>
          )}
          <Select
            value={selectedTeamId}
            onChange={handleSelectTeam}
            className="w-full text-sm sm:w-64"
            aria-label="Seleccionar equipo"
          >
            {ownTeams.length > 0 && (
              <optgroup label="Mis equipos">
                {ownTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.nombre}
                  </option>
                ))}
              </optgroup>
            )}
            {otherTeams.length > 0 && (
              <optgroup label="Otros equipos">
                {otherTeams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.nombre}
                  </option>
                ))}
              </optgroup>
            )}
          </Select>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/12 text-brand">
            <Swords className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {formatNumber(retos.length)}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Retos del equipo
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/12 text-amber-500">
            <Clock className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {counts.PENDIENTE || 0}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Pendientes
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/12 text-emerald-500">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {counts.ACEPTADO || 0}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Aceptados
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-500/12 text-cyan-500">
            <Trophy className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {counts.FINALIZADO || 0}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Finalizados
            </p>
          </div>
        </div>
      </div>

      {pendingIncoming > 0 && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs font-medium text-amber-700 dark:text-amber-200">
          <Clock className="h-4 w-4 shrink-0" />
          Tienes {pendingIncoming} reto{pendingIncoming === 1 ? "" : "s"} esperando
          tu respuesta como capitán.
        </div>
      )}

      <div className="no-scrollbar -mx-1 mb-4 flex gap-1.5 overflow-x-auto px-1 py-1">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold uppercase tracking-[0.1em] transition",
              filter === item.value
                ? "border-brand/40 bg-brand/12 text-brand"
                : "border-line bg-surface/50 text-muted hover:border-line-strong hover:text-ink"
            )}
          >
            {item.label}
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 text-[9px]",
                filter === item.value
                  ? "bg-brand/15 text-brand"
                  : "bg-surface-2 text-muted"
              )}
            >
              {counts[item.value] || 0}
            </span>
          </button>
        ))}
      </div>

      {loadingRetos ? (
        <div className="grid gap-3 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <SkeletonCard key={index} className="h-52" />
          ))}
        </div>
      ) : retosError ? (
        <ErrorState message={retosError} onRetry={() => loadRetos()} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Swords}
          title={
            filter === "TODOS"
              ? "Sin retos por ahora"
              : "No hay retos en este estado"
          }
          description={
            filter === "TODOS"
              ? isSelectedCaptain
                ? "Lanza el primer reto y empieza a mover el ranking."
                : "Cuando este equipo reciba o envíe retos, aparecerán aquí."
              : "Prueba con otro filtro para ver los demás retos."
          }
          action={
            filter === "TODOS" ? (
              isSelectedCaptain ? (
                <Button size="sm" onClick={() => setCreateOpen(true)}>
                  <Plus className="h-4 w-4" />
                  Crear reto
                </Button>
              ) : (
                <Button as={Link} to="/equipos" variant="secondary" size="sm">
                  Ver equipos
                </Button>
              )
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setFilter("TODOS")}
              >
                Ver todos
              </Button>
            )
          }
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {filtered.map((reto, index) => (
            <div
              key={reto.id ?? index}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
            >
              <RetoCard
                reto={reto}
                currentUserId={userId}
                teamMap={teamMap}
                myTeamIds={ownTeams.map((team) => team.id)}
                perspectiveTeamId={selectedTeamId}
                busy={String(actionId) === String(reto.id)}
                onAccept={handleAccept}
                onReject={handleReject}
                onMarcador={setMarcadorReto}
                localConfirmed={Boolean(
                  confirmadosLocales[`${reto.id}:${userId}`]
                )}
              />
            </div>
          ))}
        </div>
      )}

      <CrearRetoModal
        open={createOpen}
        onClose={closeCreate}
        onCreated={() => loadRetos(true)}
        equipos={equipos}
        ownTeams={ownTeams}
        defaultRetadorId={
          ownTeams.some((team) => String(team.id) === String(selectedTeamId))
            ? selectedTeamId
            : ownTeams[0]?.id
        }
        defaultRivalId={rivalParam || ""}
      />

      <MarcadorModal
        open={Boolean(marcadorReto)}
        reto={marcadorReto}
        onClose={() => setMarcadorReto(null)}
        onConfirmed={handleMarcadorConfirmed}
      />
    </div>
  );
}
