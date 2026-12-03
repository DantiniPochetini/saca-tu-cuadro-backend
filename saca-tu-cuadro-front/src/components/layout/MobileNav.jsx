import { NavLink } from "react-router-dom";
import { ClipboardList, Home, Shield, Swords, Trophy, UserRound } from "lucide-react";
import { cn } from "../../utils/cn";

const LINKS = [
  { to: "/", label: "Inicio", icon: Home, end: true },
  { to: "/ranking", label: "Ranking", icon: Trophy },
  { to: "/equipos", label: "Equipos", icon: Shield },
  { to: "/retos", label: "Retos", icon: Swords },
  { to: "/resultados", label: "Resultados", icon: ClipboardList },
  { to: "/perfil", label: "Perfil", icon: UserRound },
];

export default function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 lg:hidden">
      <div className="border-t border-line bg-surface/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl">
        <div className="mx-auto grid max-w-md grid-cols-6 px-1.5 py-1.5">
          {LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "group relative flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 text-[10px] font-semibold transition-colors",
                    isActive ? "text-brand" : "text-muted hover:text-ink"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        "absolute -top-1.5 h-1 w-8 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300",
                        isActive ? "opacity-100" : "opacity-0"
                      )}
                    />
                    <span
                      className={cn(
                        "grid h-8 w-10 place-items-center rounded-xl transition-all duration-200",
                        isActive
                          ? "bg-brand/12 text-brand"
                          : "group-hover:bg-surface-2"
                      )}
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <span className="w-full truncate text-center text-[9px] leading-tight">
                      {link.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
