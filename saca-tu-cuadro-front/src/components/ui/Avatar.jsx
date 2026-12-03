import { useState } from "react";
import { cn } from "../../utils/cn";
import { initials } from "../../utils/format";

const SIZES = {
  xs: "h-7 w-7 text-[10px]",
  sm: "h-9 w-9 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-14 w-14 text-base",
  xl: "h-20 w-20 text-xl",
};

export function UserAvatar({ user, size = "md", className }) {
  const label = user?.apodo || user?.nombre || "Jugador";
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 font-bold text-emerald-950 ring-2 ring-surface",
        SIZES[size] || SIZES.md,
        className
      )}
      title={label}
    >
      {initials(label)}
    </span>
  );
}

export function TeamCrest({ equipo, src, name, size = "md", className }) {
  const [failed, setFailed] = useState(false);
  const label = name || equipo?.nombre || "Equipo";
  const image = src || equipo?.escudoUrl;
  const showImage = image && !failed;

  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-surface-2 to-surface font-display font-bold text-brand shadow-sm",
        SIZES[size] || SIZES.md,
        className
      )}
      title={label}
    >
      {showImage ? (
        <img
          src={image}
          alt={`Escudo de ${label}`}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <>
          <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,0.18),transparent_60%)]" />
          <span className="relative">{initials(label)}</span>
        </>
      )}
    </span>
  );
}
