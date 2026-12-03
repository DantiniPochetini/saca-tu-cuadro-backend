import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  KeyRound,
  MapPin,
  RefreshCw,
  Shield,
  Swords,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import { TeamCrest, UserAvatar } from "../components/ui/Avatar";
import { RangoBadge } from "../components/ui/Badges";
import RetoCard from "../components/retos/RetoCard";
import { EmptyState, ErrorState, LoadingState } from "../components/ui/States";
import { getEquipos, getMiembrosEquipo } from "../api/equipos";
import { getRetosEquipo } from "../api/retos";
import { getApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { guardarResultados } from "../utils/resultados";
import { cn } from "../utils/cn";

function RolBadge({ rol }) {
  const isCaptain = rol === "CAPITAN";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em]",
        isCaptain
          ? "border-gold/30 bg-gold/10 text-gold"
          : "border-line bg-surface-2 text-muted"
      )}
    >
      {isCaptain && <Crown className="h-2.5 w-2.5" />}
      {isCaptain ? "Capitán" : rol || "Jugador"}
    </span>
  );
}

function EstadoMiembro({ estado }) {
  const value = estado || "ACTIVO";
  const positive = value === "ACTIVO" || value === "ACEPTADO";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em]",
        positive
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300"
          : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300"
      )}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {value}
    </span>
  );
}

export default function EquipoDetalle() {
  const { equipoId } = useParams();
  const { userId } = useAuth();
  const { success, error: toastError } = useToast();

  const [equipos, setEquipos] = useState([]);
  const [team, setTeam] = useState(null);
  const [miembros, setMiembros] = useState([]);
  const [retos, setRetos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("miembros");
  const [refreshing, setRefreshing] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError("");

      try {
        const equiposData = await getEquipos();
        setEquipos(equiposData);
        const found = equiposData.find(
          (item) => String(item.id) === String(equipoId)
        );

        if (!found) {
          setTeam(null);
          setError("No encontramos este equipo. Puede que ya no exista.");
          return;
        }

        setTeam(found);

        const [membersResult, retosResult] = await Promise.allSettled([
          getMiembrosEquipo(equipoId),
          getRetosEquipo(equipoId),
        ]);

        setMiembros(
          membersResult.status === "fulfilled" ? membersResult.value : []
        );
        if (retosResult.status === "fulfilled") {
          setRetos(retosResult.value);
          guardarResultados(retosResult.value);
        } else {
          setRetos([]);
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
    [equipoId, toastError]
  );

  useEffect(() => {
    load();
  }, [load]);

  const teamMap = useMemo(() => {
    const map = {};
    equipos.forEach((item) => {
      map[item.id] = item;
    });
    return map;
  }, [equipos]);

  const myTeams = useMemo(
    () =>
      equipos.filter(
        (item) => userId && String(item.capitanId) === String(userId)
      ),
    [equipos, userId]
  );

  const isCaptain = Boolean(userId) && String(team?.capitanId) === String(userId);
  const finalizados = retos.filter((reto) => reto.finalizado).length;
  const myRetadorTeam = myTeams.find(
    (item) => String(item.id) !== String(team?.id)
  );

  const handleCopy = async () => {
    if (!team?.codigoInvitacion) return;
    try {
      await navigator.clipboard.writeText(team.codigoInvitacion);
      setCopied(true);
      success("Código de invitación copiado.");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      toastError("No se pudo copiar. Selecciona el código manualmente.");
    }
  };

  if (loading) {
    return (
      <div className="animate-fade-up">
        <PageHeader eyebrow="Equipo" title="Cargando cuadro..." />
        <LoadingState message="Trayendo plantel y retos..." />
      </div>
    );
  }

  if (error || !team) {
    return (
      <div className="animate-fade-up">
        <PageHeader eyebrow="Equipo" title="No disponible" />
        <ErrorState message={error || "Equipo no encontrado."} onRetry={() => load()} />
        <div className="mt-4 text-center">
          <Button as={Link} to="/equipos" variant="secondary" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Volver a equipos
          </Button>
        </div>
      </div>
    );
  }

  const retarHref = `/retos?rival=${team.id}${
    myRetadorTeam ? `&equipo=${myRetadorTeam.id}` : ""
  }`;

  return (
    <div className="animate-fade-up">
      <Link
        to="/equipos"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver a equipos
      </Link>

      <section className="card pitch-glow relative overflow-hidden p-5 sm:p-6">
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <TeamCrest equipo={team} size="xl" className="ring-4 ring-brand/10" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {team.nombre}
                </h1>
                {isCaptain && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-brand">
                    <Crown className="h-3 w-3" />
                    Tu equipo
                  </span>
                )}
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="h-4 w-4" />
                {team.zonaHabitual || "Zona por definir"}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                <Crown className="h-3.5 w-3.5 text-gold" />
                Capitán:{" "}
                <span className="font-semibold text-ink/80">
                  {team.capitanApodo || "Por definir"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => load(true)}
              loading={refreshing}
            >
              {!refreshing && <RefreshCw className="h-4 w-4" />}
              Actualizar
            </Button>
            {!isCaptain && (
              <Button as={Link} to={retarHref} size="sm">
                <Swords className="h-4 w-4" />
                Retar equipo
              </Button>
            )}
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface/60 px-3 py-2.5">
            <p className="font-display text-lg font-bold leading-none text-ink">
              {miembros.length}
            </p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
              Miembros
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface/60 px-3 py-2.5">
            <p className="font-display text-lg font-bold leading-none text-ink">
              {retos.length}
            </p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
              Retos
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface/60 px-3 py-2.5">
            <p className="font-display text-lg font-bold leading-none text-ink">
              {finalizados}
            </p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
              Finalizados
            </p>
          </div>
          <div className="rounded-xl border border-line bg-surface/60 px-3 py-2.5">
            <p className="truncate font-display text-sm font-bold leading-tight text-ink">
              {team.estado || "Activo"}
            </p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
              Estado
            </p>
          </div>
        </div>

        {isCaptain && (
          <div className="relative mt-4 flex flex-col gap-2 rounded-xl border border-brand/25 bg-brand/[0.06] p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-brand" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                  Código de invitación
                </p>
                <p className="font-display text-lg font-bold tracking-[0.2em] text-ink">
                  {team.codigoInvitacion || "No disponible"}
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleCopy}
              disabled={!team.codigoInvitacion}
            >
              {copied ? (
                <Check className="h-4 w-4 text-brand" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? "Copiado" : "Copiar código"}
            </Button>
          </div>
        )}
      </section>

      <div className="mt-6 mb-4 flex items-center justify-between gap-3">
        <div className="flex gap-1.5 rounded-xl border border-line bg-surface/50 p-1">
          <button
            type="button"
            onClick={() => setTab("miembros")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition",
              tab === "miembros"
                ? "bg-brand/12 text-brand"
                : "text-muted hover:text-ink"
            )}
          >
            <Users className="h-3.5 w-3.5" />
            Plantel
            <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[9px]">
              {miembros.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab("retos")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition",
              tab === "retos"
                ? "bg-brand/12 text-brand"
                : "text-muted hover:text-ink"
            )}
          >
            <Swords className="h-3.5 w-3.5" />
            Retos
            <span className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[9px]">
              {retos.length}
            </span>
          </button>
        </div>

        {tab === "retos" && retos.length > 0 && (
          <Button as={Link} to={`/retos?equipo=${team.id}`} variant="ghost" size="sm">
            Gestionar en Retos
          </Button>
        )}
      </div>

      {tab === "miembros" ? (
        miembros.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Plantel vacío"
            description={
              isCaptain
                ? "Comparte tu código de invitación para que se sumen jugadores."
                : "Este equipo aún no tiene miembros registrados."
            }
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="hidden grid-cols-[1fr_120px_120px] border-b border-line bg-surface-2/60 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-muted sm:grid">
              <span>Jugador</span>
              <span>Rol</span>
              <span>Estado</span>
            </div>
            <div className="divide-y divide-line/60">
              {miembros.map((miembro, index) => (
                <div
                  key={miembro.id ?? miembro.usuarioId ?? index}
                  className="grid gap-2 px-4 py-3 sm:grid-cols-[1fr_120px_120px] sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      user={{ apodo: miembro.apodoUsuario }}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {miembro.apodoUsuario || "Jugador"}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {miembro.nombreEquipo || team.nombre}
                        {miembro.usuarioId ? ` · ID ${miembro.usuarioId}` : ""}
                      </p>
                    </div>
                  </div>
                  <div>
                    <RolBadge rol={miembro.rol} />
                  </div>
                  <div>
                    <EstadoMiembro estado={miembro.estado} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ) : retos.length === 0 ? (
        <EmptyState
          icon={Swords}
          title="Sin retos registrados"
          description={
            isCaptain
              ? "Lanza el primer reto desde la sección Retos."
              : "Este equipo todavía no ha jugado ningún reto."
          }
          action={
            isCaptain ? (
              <Button as={Link} to={`/retos?equipo=${team.id}`} size="sm">
                <Swords className="h-4 w-4" />
                Ir a retos
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {retos.map((reto, index) => (
            <div
              key={reto.id ?? index}
              className="animate-fade-up"
              style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
            >
              <RetoCard
                reto={reto}
                currentUserId={userId}
                teamMap={teamMap}
                myTeamIds={myTeams.map((item) => item.id)}
                perspectiveTeamId={team.id}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
