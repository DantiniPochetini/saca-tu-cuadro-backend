import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import Button from "../components/ui/Button";
import { UserAvatar, TeamCrest } from "../components/ui/Avatar";
import { PosicionBadge, RangoBadge } from "../components/ui/Badges";
import EquipoCard from "../components/equipos/EquipoCard";
import { EmptyState, SkeletonCard } from "../components/ui/States";
import { getRanking } from "../api/ranking";
import { getEquipos } from "../api/equipos";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { formatNumber, posicionLabel } from "../utils/format";

export default function Inicio() {
  const { usuario, userId } = useAuth();
  const { error: toastError } = useToast();
  const [ranking, setRanking] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      const [rankingResult, equiposResult] = await Promise.allSettled([
        getRanking(),
        getEquipos(),
      ]);

      if (!active) return;

      if (rankingResult.status === "fulfilled") {
        setRanking(rankingResult.value);
      }
      if (equiposResult.status === "fulfilled") {
        setEquipos(equiposResult.value);
      }

      if (
        rankingResult.status === "rejected" &&
        equiposResult.status === "rejected"
      ) {
        setOffline(true);
        toastError(
          "No pudimos cargar el panel. Verifica que el backend esté activo.",
          "Modo sin conexión"
        );
      }

      setLoading(false);
    }

    load();
    return () => {
      active = false;
    };
  }, [toastError]);

  const myTeams = useMemo(
    () =>
      equipos.filter(
        (equipo) => userId && String(equipo.capitanId) === String(userId)
      ),
    [equipos, userId]
  );

  const myTeamIds = useMemo(
    () => new Set(myTeams.map((team) => String(team.id))),
    [myTeams]
  );

  const bestRanking = useMemo(() => {
    const mine = ranking.filter((item) => myTeamIds.has(String(item.equipoId)));
    if (mine.length === 0) return null;
    return [...mine].sort(
      (a, b) => (a.posicion || 999) - (b.posicion || 999)
    )[0];
  }, [ranking, myTeamIds]);

  const topFive = ranking.slice(0, 5);
  const season = new Date().getFullYear();

  return (
    <div className="animate-fade-up space-y-6">
      <section className="relative overflow-hidden rounded-[28px] border border-line bg-gradient-to-br from-surface via-surface to-surface-2 p-5 shadow-xl sm:p-7">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/15 blur-3xl" />
          <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute right-6 top-1/2 hidden h-64 w-64 -translate-y-1/2 rounded-full border border-brand/10 sm:block" />
          <div className="absolute right-16 top-1/2 hidden h-36 w-36 -translate-y-1/2 rounded-full border border-brand/10 sm:block" />
          <div className="absolute inset-y-0 right-0 hidden w-px bg-brand/10 sm:block" />
        </div>

        <div className="relative grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-brand">
              <Sparkles className="h-3 w-3" />
              Temporada {season}
            </span>
            <h1 className="mt-4 font-display text-3xl font-bold leading-[1.08] tracking-tight text-ink text-balance sm:text-4xl">
              Hola,{" "}
              <span className="bg-gradient-to-r from-emerald-500 to-cyan-400 bg-clip-text text-transparent">
                {usuario?.apodo || usuario?.nombre || "jugador"}
              </span>
              .
              <br />
              Tu cuadro está listo.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-[15px]">
              Organiza a tu equipo, reta a los rivales del barrio y escala en el
              ranking. Cada partido cuenta para llegar a Diamante.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button as={Link} to="/retos" size="md">
                <Swords className="h-4 w-4" />
                Ver retos
              </Button>
              <Button as={Link} to="/ranking" variant="secondary" size="md">
                <Trophy className="h-4 w-4" />
                Explorar ranking
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-brand" />
                <b className="text-ink">{myTeams.length}</b> equipos a tu mando
              </span>
              <span className="flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-accent" />
                <b className="text-ink">{ranking.length}</b> equipos en el ranking
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-gold" />
                {usuario?.distrito || "Tu zona"}
              </span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-emerald-400/20 bg-[#04140f] p-5 text-emerald-50 shadow-2xl">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(400px_240px_at_85%_0%,rgba(16,185,129,0.28),transparent_65%),radial-gradient(300px_200px_at_0%_100%,rgba(34,211,238,0.18),transparent_65%)]" />
            <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full border border-emerald-300/15" />

            <div className="relative flex items-center justify-between">
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-emerald-200/70">
                Carta de jugador
              </span>
              {bestRanking ? (
                <RangoBadge rango={bestRanking.rango} size="sm" />
              ) : (
                <span className="rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-300">
                  Sin rango
                </span>
              )}
            </div>

            <div className="relative mt-4 flex items-center gap-3.5">
              <UserAvatar
                user={usuario}
                size="xl"
                className="ring-4 ring-emerald-400/20"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-xl font-bold leading-tight">
                  {usuario?.apodo || usuario?.nombre || "Jugador"}
                </p>
                <p className="truncate text-xs text-emerald-100/60">
                  {usuario?.nombre}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {usuario?.posicionPreferida && (
                    <PosicionBadge
                      posicion={usuario.posicionPreferida}
                      className="border-emerald-300/25 bg-emerald-400/10 text-emerald-300"
                    />
                  )}
                  <span className="inline-flex items-center rounded-full border border-emerald-300/20 bg-emerald-400/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-emerald-200/80">
                    {posicionLabel(usuario?.posicionPreferida)}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mt-5 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.04] py-3 text-center">
              <div>
                <p className="font-display text-lg font-bold leading-none">
                  {myTeams.length}
                </p>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.16em] text-emerald-100/50">
                  Equipos
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-bold leading-none">
                  {bestRanking ? `#${bestRanking.posicion}` : "—"}
                </p>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.16em] text-emerald-100/50">
                  Ranking
                </p>
              </div>
              <div>
                <p className="font-display text-lg font-bold leading-none">
                  {bestRanking ? formatNumber(bestRanking.puntos) : "0"}
                </p>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.16em] text-emerald-100/50">
                  Puntos
                </p>
              </div>
            </div>

            <p className="relative mt-4 flex items-center gap-2 text-[11px] text-emerald-100/55">
              <Target className="h-3.5 w-3.5 text-emerald-300" />
              {bestRanking
                ? "Sigue sumando para subir de rango."
                : "Consigue tu primer reto para entrar al ranking."}
            </p>
          </div>
        </div>
      </section>

      {offline && (
        <div className="rounded-xl border border-rose-500/25 bg-rose-500/8 px-4 py-3 text-sm text-rose-500">
          No pudimos conectar con el backend. Revisa que esté corriendo en{" "}
          <span className="font-semibold">http://localhost:8080</span>.
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-3">
        <Link
          to="/retos"
          className="card card-hover group flex items-center gap-3.5 p-4"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand/12 text-brand">
            <Swords className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-ink">
              Lanzar un reto
            </p>
            <p className="mt-0.5 text-[11px] text-muted">
              Busca rival y define la cancha
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-brand" />
        </Link>
        <Link
          to="/ranking"
          className="card card-hover group flex items-center gap-3.5 p-4"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold/12 text-gold">
            <Trophy className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-ink">
              Ver el ranking
            </p>
            <p className="mt-0.5 text-[11px] text-muted">
              Mira quién manda en la cancha
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-brand" />
        </Link>
        <Link
          to="/equipos"
          className="card card-hover group flex items-center gap-3.5 p-4"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent">
            <Shield className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-bold text-ink">
              Armar mi equipo
            </p>
            <p className="mt-0.5 text-[11px] text-muted">
              Crea o únete con un código
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-brand" />
        </Link>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Tus equipos
              </h2>
              <p className="text-xs text-muted">
                Los cuadros que capitaneas esta temporada.
              </p>
            </div>
            <Link
              to="/equipos"
              className="flex items-center gap-1 text-xs font-semibold text-brand transition hover:gap-2"
            >
              Ver todos <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <SkeletonCard className="h-40" />
              <SkeletonCard className="h-40" />
            </div>
          ) : myTeams.length === 0 ? (
            <EmptyState
              icon={Shield}
              title="Aún no tienes equipo"
              description="Crea tu primer cuadro o únete a uno con el código de invitación."
              action={
                <Button as={Link} to="/equipos" size="sm">
                  <Plus className="h-4 w-4" />
                  Crear equipo
                </Button>
              }
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {myTeams.slice(0, 4).map((equipo) => (
                <EquipoCard key={equipo.id} equipo={equipo} isCaptain />
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Top del ranking
              </h2>
              <p className="text-xs text-muted">
                Los punteros de la tabla general.
              </p>
            </div>
            <Link
              to="/ranking"
              className="flex items-center gap-1 text-xs font-semibold text-brand transition hover:gap-2"
            >
              Ver todo <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="card overflow-hidden">
            {loading ? (
              <div className="space-y-2 p-3">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div key={index} className="skeleton h-12 rounded-xl" />
                ))}
              </div>
            ) : topFive.length === 0 ? (
              <div className="p-6 text-center">
                <Trophy className="mx-auto h-8 w-8 text-muted/60" />
                <p className="mt-2 text-sm font-semibold text-ink">
                  Ranking vacío
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Juega el primer reto para aparecer aquí.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-line/60">
                {topFive.map((item, index) => {
                  const position = item.posicion || index + 1;
                  return (
                    <Link
                      key={item.equipoId ?? item.id ?? index}
                      to={`/equipos/${item.equipoId}`}
                      className="group flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-surface-2/70"
                    >
                      <span
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-xs font-bold ring-1 ${
                          position === 1
                            ? "bg-yellow-400/15 text-yellow-600 ring-yellow-400/30 dark:text-yellow-300"
                            : position === 2
                              ? "bg-slate-400/15 text-slate-600 ring-slate-400/30 dark:text-slate-200"
                              : position === 3
                                ? "bg-amber-600/15 text-amber-700 ring-amber-600/30 dark:text-amber-300"
                                : "bg-surface-2 text-muted ring-line"
                        }`}
                      >
                        {position}
                      </span>
                      <TeamCrest equipo={item} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {item.nombre || "Equipo"}
                        </p>
                        <p className="truncate text-[10px] text-muted">
                          {item.zonaHabitual || "Zona por definir"}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <RangoBadge rango={item.rango} size="sm" showIcon={false} />
                        <span className="w-10 text-right font-display text-sm font-bold text-ink">
                          {formatNumber(item.puntos)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
