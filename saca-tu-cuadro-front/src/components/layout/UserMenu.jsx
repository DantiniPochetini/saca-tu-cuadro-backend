import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRightLeft,
  ChevronDown,
  LogOut,
  Plus,
  UserRound,
  Users,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { UserAvatar } from "../ui/Avatar";
import { PosicionBadge } from "../ui/Badges";

export default function UserMenu() {
  const { usuario, usuariosGuardados, switchUser, logout } = useAuth();
  const { success, info } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const others = usuariosGuardados.filter(
    (user) =>
      String(user.id ?? user.email) !== String(usuario?.id ?? usuario?.email)
  );

  const handleSwitch = (user) => {
    switchUser(user);
    setOpen(false);
    success(`Ahora juegas como ${user.apodo || user.nombre}.`);
    navigate("/");
  };

  const handleLogout = () => {
    logout();
    setOpen(false);
    info("Sesión cerrada. Tus cuentas guardadas siguen disponibles.");
    navigate("/login");
  };

  const handleAddAccount = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-xl border border-transparent p-1 pr-1.5 transition hover:border-line hover:bg-surface-2/70 sm:pr-2.5"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <UserAvatar user={usuario} size="sm" />
        <span className="hidden text-left md:block">
          <span className="block max-w-[130px] truncate text-sm font-semibold leading-tight text-ink">
            {usuario?.apodo || usuario?.nombre || "Jugador"}
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.12em] text-muted">
            {usuario?.posicionPreferida || "Jugador"}
          </span>
        </span>
        <ChevronDown
          className={`hidden h-4 w-4 text-muted transition-transform duration-200 sm:block ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="animate-pop absolute right-0 top-[calc(100%+10px)] w-[300px] overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl"
        >
          <div className="relative overflow-hidden border-b border-line bg-gradient-to-br from-emerald-500/12 via-transparent to-cyan-500/10 p-4">
            <div className="flex items-center gap-3">
              <UserAvatar user={usuario} size="md" />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-ink">
                  {usuario?.apodo || usuario?.nombre || "Jugador"}
                </p>
                <p className="truncate text-xs text-muted">{usuario?.email}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {usuario?.posicionPreferida && (
                <PosicionBadge posicion={usuario.posicionPreferida} />
              )}
              {usuario?.distrito && (
                <span className="inline-flex items-center rounded-full border border-line bg-surface/70 px-2.5 py-1 text-[10px] font-semibold text-muted">
                  {usuario.distrito}
                </span>
              )}
            </div>
          </div>

          <div className="p-2">
            <Link
              to="/perfil"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-surface-2"
              role="menuitem"
            >
              <UserRound className="h-4 w-4 text-muted" />
              Mi perfil
            </Link>
            <Link
              to="/equipos"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-surface-2"
              role="menuitem"
            >
              <Users className="h-4 w-4 text-muted" />
              Mis equipos
            </Link>
          </div>

          {others.length > 0 && (
            <div className="border-t border-line px-2 py-2">
              <p className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
                <ArrowRightLeft className="h-3 w-3" />
                Cambio rápido
              </p>
              <div className="max-h-44 overflow-y-auto">
                {others.map((user) => (
                  <button
                    key={user.id ?? user.email ?? user.apodo}
                    type="button"
                    onClick={() => handleSwitch(user)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-surface-2"
                    role="menuitem"
                  >
                    <UserAvatar user={user} size="xs" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {user.apodo || user.nombre}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {user.email}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-line p-2">
            <button
              type="button"
              onClick={handleAddAccount}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition hover:bg-surface-2"
              role="menuitem"
            >
              <Plus className="h-4 w-4 text-muted" />
              Agregar otra cuenta
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-500 transition hover:bg-rose-500/10"
              role="menuitem"
            >
              <LogOut className="h-4 w-4" />
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
