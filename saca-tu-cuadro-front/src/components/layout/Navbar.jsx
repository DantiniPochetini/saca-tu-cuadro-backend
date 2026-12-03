import { NavLink } from "react-router-dom";
import { ClipboardList, Home, Shield, Swords, Trophy } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";
import { cn } from "../../utils/cn";

const LINKS = [
  { to: "/", label: "Inicio", icon: Home, end: true },
  { to: "/ranking", label: "Ranking", icon: Trophy },
  { to: "/equipos", label: "Equipos", icon: Shield },
  { to: "/retos", label: "Retos", icon: Swords },
  { to: "/resultados", label: "Resultados", icon: ClipboardList },
];

export default function Navbar() {
  return (
    <header className="glass-header sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 rounded-2xl border border-line/70 bg-surface/45 p-1 lg:flex">
          {LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    "relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200",
                    isActive
                      ? "bg-gradient-to-r from-emerald-500/18 to-cyan-500/12 text-brand shadow-sm"
                      : "text-muted hover:bg-surface-2/80 hover:text-ink"
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
