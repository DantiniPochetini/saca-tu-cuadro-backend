import { Crown, Flame, Trophy } from "lucide-react";
import { TeamCrest } from "../ui/Avatar";
import { RangoBadge } from "../ui/Badges";
import { formatNumber } from "../../utils/format";
import { cn } from "../../utils/cn";

const STYLES = {
  1: {
    card: "border-yellow-400/45 bg-gradient-to-b from-yellow-400/18 via-surface to-surface",
    glow: "shadow-[0_20px_60px_-28px_rgba(250,204,21,0.65)]",
    medal: "from-yellow-300 to-amber-500 text-amber-950",
    icon: Crown,
    height: "sm:pb-7 sm:pt-6",
  },
  2: {
    card: "border-slate-400/35 bg-gradient-to-b from-slate-400/12 via-surface to-surface",
    glow: "shadow-[0_16px_45px_-30px_rgba(148,163,184,0.7)]",
    medal: "from-slate-200 to-slate-400 text-slate-800",
    icon: Trophy,
    height: "sm:pb-5 sm:pt-5",
  },
  3: {
    card: "border-amber-600/35 bg-gradient-to-b from-amber-600/12 via-surface to-surface",
    glow: "shadow-[0_16px_45px_-30px_rgba(217,119,6,0.6)]",
    medal: "from-amber-300 to-orange-500 text-amber-950",
    icon: Flame,
    height: "sm:pb-5 sm:pt-5",
  },
};

function PodiumCard({ item, place, orderClass }) {
  const style = STYLES[place];
  const Icon = style.icon;

  return (
    <div className={cn("order-none", orderClass)}>
      <div
        className={cn(
          "card card-hover relative overflow-hidden p-3 text-center sm:p-4",
          style.card,
          style.glow,
          style.height
        )}
      >
        <span className="pointer-events-none absolute -right-6 -top-6 font-display text-[80px] font-bold leading-none text-ink/[0.04]">
          {place}
        </span>

        <span
          className={cn(
            "mx-auto mb-2 grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br shadow-md sm:h-9 sm:w-9",
            style.medal
          )}
        >
          <Icon className="h-4 w-4" />
        </span>

        <div className="flex justify-center">
          <TeamCrest
            equipo={item}
            size={place === 1 ? "lg" : "md"}
            className={place === 1 ? "ring-4 ring-yellow-400/15" : ""}
          />
        </div>

        <p className="mt-2 truncate font-display text-sm font-bold text-ink sm:text-base">
          {item.nombre || "Equipo"}
        </p>
        <p className="truncate text-[10px] text-muted sm:text-[11px]">
          {item.zonaHabitual || "Zona por definir"}
        </p>

        <div className="mt-2 flex justify-center">
          <RangoBadge rango={item.rango} size="sm" />
        </div>

        <div className="mt-2.5 rounded-xl border border-line/70 bg-surface/60 px-2 py-1.5">
          <p className="font-display text-lg font-bold leading-none text-ink sm:text-xl">
            {formatNumber(item.puntos)}
          </p>
          <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-muted">
            puntos
          </p>
        </div>

        <p className="mt-2 truncate text-[10px] text-muted">
          <span className="font-semibold text-ink/80">
            {item.capitanApodo || "Capitán"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default function Podium({ items = [] }) {
  const sorted = [...items].sort((a, b) => (a.posicion || 99) - (b.posicion || 99));
  const top = sorted.slice(0, 3);
  if (top.length === 0) return null;

  const places = [top[1], top[0], top[2]];
  const placeNumbers = [2, 1, 3];
  const orderClasses = ["order-2 sm:order-1", "order-1 sm:order-2", "order-3"];

  return (
    <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
      {places.map((item, index) =>
        item ? (
          <PodiumCard
            key={item.equipoId ?? item.id ?? placeNumbers[index]}
            item={item}
            place={placeNumbers[index]}
            orderClass={orderClasses[index]}
          />
        ) : (
          <div key={`empty-${index}`} className={orderClasses[index]} />
        )
      )}
    </div>
  );
}
