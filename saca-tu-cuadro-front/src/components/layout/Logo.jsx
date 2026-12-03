import { Link } from "react-router-dom";
import { cn } from "../../utils/cn";

export default function Logo({ className, compact = false }) {
  return (
    <Link
      to="/"
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="Saca tu Cuadro, ir al inicio"
    >
      <span className="relative">
        <span className="absolute inset-0 -z-10 rounded-2xl bg-emerald-500/30 blur-xl transition-opacity duration-300 group-hover:opacity-100 sm:opacity-60" />
        <img
          src="/logo.png"
          alt="Logo Saca tu Cuadro"
          className="logo-animado h-10 w-10 rounded-xl object-contain drop-shadow-lg sm:h-11 sm:w-11"
        />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block font-display text-[17px] font-bold tracking-tight text-ink sm:text-lg">
            SACA TU{" "}
            <span className="bg-gradient-to-r from-emerald-500 to-cyan-400 bg-clip-text text-transparent">
              CUADRO
            </span>
          </span>
          <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.28em] text-muted sm:block">
            Retos · Fútbol 6
          </span>
        </span>
      )}
    </Link>
  );
}
