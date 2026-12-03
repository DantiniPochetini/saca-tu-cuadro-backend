import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRightLeft,
  Crown,
  LogOut,
  Mail,
  MapPin,
  Moon,
  Pencil,
  Phone,
  Plus,
  Shield,
  Sun,
  Target,
  Trash2,
  Trophy,
  UserRound,
} from "lucide-react";
import PageHeader from "../components/ui/PageHeader";
import Button from "../components/ui/Button";
import { UserAvatar, TeamCrest } from "../components/ui/Avatar";
import { PosicionBadge, RangoBadge } from "../components/ui/Badges";
import { SkeletonCard } from "../components/ui/States";
import EditarPerfilModal from "../components/perfil/EditarPerfilModal";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useToast } from "../context/ToastContext";
import { getEquipos } from "../api/equipos";
import { getRanking } from "../api/ranking";
import { formatNumber } from "../utils/format";
import { cn } from "../utils/cn";

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line/70 bg-surface-2/50 px-3.5 py-2.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface text-muted ring-1 ring-line">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-muted">
          {label}
        </p>
        <p className="truncate text-sm font-semibold text-ink">
          {value || "No registrado"}
        </p>
      </div>
    </div>
  );
}

export default function Perfil() {
  const {
    usuario,
    userId,
    usuariosGuardados,
    switchUser,
    forgetUser,
    logout,
  } = useAuth();
  const { theme, setTheme } = useTheme();
  const { success, info } = useToast();
  const navigate = useNavigate();

  const [equipos, setEquipos] = useState([]);
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      const [equiposResult, rankingResult] = await Promise.allSettled([
        getEquipos(),
        getRanking(),
      ]);
      if (!active) return;
      if (equiposResult.status === "fulfilled") setEquipos(equiposResult.value);
      if (rankingResult.status === "fulfilled") setRanking(rankingResult.value);
      setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const myTeams = useMemo(
    () =>
      equipos.filter(
        (equipo) => userId && String(equipo.capitanId) === String(userId)
      ),
    [equipos, userId]
  );

  const bestRanking = useMemo(() => {
    const ids = new Set(myTeams.map((team) => String(team.id)));
    const mine = ranking.filter((item) => ids.has(String(item.equipoId)));
    if (mine.length === 0) return null;
    return [...mine].sort((a, b) => (a.posicion || 999) - (b.posicion || 999))[0];
  }, [ranking, myTeams]);

  const currentKey = String(usuario?.id ?? usuario?.email);

  const handleSwitch = (user) => {
    if (String(user.id ?? user.email) === currentKey) return;
    switchUser(user);
    success(`Ahora juegas como ${user.apodo || user.nombre}.`);
    navigate("/");
  };

  const handleRemove = (user) => {
    const isCurrent = String(user.id ?? user.email) === currentKey;
    const message = isCurrent
      ? "Esta es tu sesión actual. ¿Cerrar sesión y quitar la cuenta de este dispositivo?"
      : `¿Quitar a ${user.apodo || user.nombre} de las cuentas guardadas?`;
    if (!window.confirm(message)) return;

    forgetUser(user);
    if (isCurrent) {
      info("Sesión cerrada.");
      navigate("/login");
    } else {
      success("Cuenta eliminada de este dispositivo.");
    }
  };

  const handleLogout = () => {
    logout();
    info("Sesión cerrada. Tus cuentas guardadas siguen disponibles.");
    navigate("/login");
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Tu identidad en la cancha"
        title="Mi perfil"
        description="Revisa tus datos de jugador, cambia de cuenta y personaliza cómo ves Saca tu Cuadro."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="h-4 w-4" />
              Editar datos
            </Button>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Cerrar sesión
            </Button>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand/12 text-brand">
            <Shield className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {myTeams.length}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Tus equipos
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/12 text-gold">
            <Trophy className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {bestRanking ? `#${bestRanking.posicion}` : "—"}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Mejor posición
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/12 text-accent">
            <Target className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {bestRanking ? formatNumber(bestRanking.puntos) : "0"}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Puntos
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-surface-2 text-muted ring-1 ring-line">
            <ArrowRightLeft className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-xl font-bold leading-none text-ink">
              {usuariosGuardados.length}
            </p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
              Cuentas guardadas
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-5">
          <div className="card pitch-glow relative overflow-hidden p-5 sm:p-6">
            <div className="relative flex flex-col items-center gap-4 text-center sm:flex-row sm:items-start sm:text-left">
              <UserAvatar
                user={usuario}
                size="xl"
                className="ring-4 ring-brand/15"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <h2 className="font-display text-2xl font-bold text-ink">
                    {usuario?.apodo || usuario?.nombre || "Jugador"}
                  </h2>
                  {bestRanking && <RangoBadge rango={bestRanking.rango} />}
                </div>
                <p className="mt-0.5 truncate text-sm text-muted">
                  {usuario?.nombre || "Nombre no registrado"}
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                  {usuario?.posicionPreferida && (
                    <PosicionBadge posicion={usuario.posicionPreferida} />
                  )}
                  {usuario?.distrito && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                      <MapPin className="h-3 w-3" />
                      {usuario.distrito}
                    </span>
                  )}
                  <span className="inline-flex items-center rounded-full border border-line bg-surface-2 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-muted">
                    ID {usuario?.id ?? "—"}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative mt-5 grid gap-2 sm:grid-cols-2">
              <InfoRow icon={Mail} label="Correo" value={usuario?.email} />
              <InfoRow icon={Phone} label="Teléfono" value={usuario?.telefono} />
              <InfoRow icon={MapPin} label="Distrito" value={usuario?.distrito} />
              <InfoRow
                icon={UserRound}
                label="Posición"
                value={usuario?.posicionPreferida}
              />
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Tus equipos
                </h3>
                <p className="text-xs text-muted">
                  Equipos que capitaneas actualmente.
                </p>
              </div>
              <Link
                to="/equipos"
                className="text-xs font-semibold text-brand transition hover:underline"
              >
                Gestionar
              </Link>
            </div>

            {loading ? (
              <SkeletonCard className="h-24" />
            ) : myTeams.length === 0 ? (
              <div className="card flex flex-col items-center gap-2 px-4 py-6 text-center">
                <Crown className="h-6 w-6 text-muted/60" />
                <p className="text-sm font-semibold text-ink">
                  Todavía no capitaneas equipos
                </p>
                <Button as={Link} to="/equipos" size="sm" variant="secondary">
                  <Plus className="h-4 w-4" />
                  Crear equipo
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                {myTeams.map((equipo) => (
                  <Link
                    key={equipo.id}
                    to={`/equipos/${equipo.id}`}
                    className="card card-hover flex items-center gap-3 p-3"
                  >
                    <TeamCrest equipo={equipo} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">
                        {equipo.nombre}
                      </p>
                      <p className="truncate text-[11px] text-muted">
                        {equipo.zonaHabitual || "Zona por definir"}
                      </p>
                    </div>
                    {bestRanking &&
                      String(bestRanking.equipoId) === String(equipo.id) && (
                        <RangoBadge rango={bestRanking.rango} size="sm" />
                      )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="space-y-5">
          <div className="card p-4">
            <h3 className="font-display text-base font-bold text-ink">
              Apariencia
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Elige cómo quieres ver la cancha. Se guarda en este dispositivo.
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={cn(
                  "rounded-xl border p-3 text-left transition",
                  theme === "dark"
                    ? "border-brand/50 bg-brand/8 ring-2 ring-brand/20"
                    : "border-line bg-surface-2/50 hover:border-line-strong"
                )}
              >
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Moon className="h-4 w-4 text-cyan-400" />
                  Oscuro
                </span>
                <span className="mt-2 block h-10 rounded-lg border border-white/10 bg-[#04120e] p-1.5">
                  <span className="block h-1.5 w-2/3 rounded-full bg-emerald-400/70" />
                  <span className="mt-1 block h-1 w-1/2 rounded-full bg-white/20" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={cn(
                  "rounded-xl border p-3 text-left transition",
                  theme === "light"
                    ? "border-brand/50 bg-brand/8 ring-2 ring-brand/20"
                    : "border-line bg-surface-2/50 hover:border-line-strong"
                )}
              >
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <Sun className="h-4 w-4 text-amber-500" />
                  Claro
                </span>
                <span className="mt-2 block h-10 rounded-lg border border-black/10 bg-[#f2f7f4] p-1.5">
                  <span className="block h-1.5 w-2/3 rounded-full bg-emerald-600/70" />
                  <span className="mt-1 block h-1 w-1/2 rounded-full bg-black/15" />
                </span>
              </button>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  Cambio de cuenta
                </h3>
                <p className="text-xs text-muted">
                  Entra rápido con tus cuentas guardadas.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                <Plus className="h-4 w-4" />
                Agregar
              </Button>
            </div>

            <div className="divide-y divide-line/60">
              {usuariosGuardados.length === 0 ? (
                <p className="px-4 py-5 text-center text-xs text-muted">
                  No hay cuentas guardadas en este dispositivo.
                </p>
              ) : (
                usuariosGuardados.map((user) => {
                  const isCurrent = String(user.id ?? user.email) === currentKey;
                  return (
                    <div
                      key={user.id ?? user.email}
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-2.5",
                        isCurrent && "bg-brand/[0.05]"
                      )}
                    >
                      <UserAvatar user={user} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-ink">
                          {user.apodo || user.nombre}
                          {isCurrent && (
                            <span className="rounded bg-brand/12 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-brand">
                              Actual
                            </span>
                          )}
                        </p>
                        <p className="truncate text-[11px] text-muted">
                          {user.email}
                        </p>
                      </div>
                      {!isCurrent && (
                        <button
                          type="button"
                          onClick={() => handleSwitch(user)}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-surface-2 hover:text-brand"
                          title="Cambiar a esta cuenta"
                        >
                          <ArrowRightLeft className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemove(user)}
                        className="rounded-lg p-1.5 text-muted transition hover:bg-rose-500/10 hover:text-rose-500"
                        title="Quitar de este dispositivo"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.04] p-4">
            <h3 className="text-sm font-bold text-ink">Cerrar sesión</h3>
            <p className="mt-0.5 text-xs text-muted">
              Tus cuentas guardadas se mantienen para que puedas volver rápido.
            </p>
            <Button variant="danger" size="sm" className="mt-3" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Salir de mi cuenta
            </Button>
          </div>
        </section>
      </div>

      <EditarPerfilModal open={editOpen} onClose={() => setEditOpen(false)} />
    </div>
  );
}
