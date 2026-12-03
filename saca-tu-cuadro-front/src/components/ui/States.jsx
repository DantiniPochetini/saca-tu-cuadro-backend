import { Loader2 } from "lucide-react";
import { cn } from "../../utils/cn";

export function LoadingState({ message = "Cargando información...", className }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-16 text-center",
        className
      )}
    >
      <span className="relative grid h-12 w-12 place-items-center rounded-2xl border border-line bg-surface">
        <Loader2 className="h-5 w-5 animate-spin text-brand" />
      </span>
      <p className="text-sm font-medium text-muted">{message}</p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        "card flex flex-col items-center justify-center px-6 py-14 text-center",
        className
      )}
    >
      {Icon && (
        <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand/10 text-brand">
          <Icon className="h-7 w-7" />
        </span>
      )}
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      {description && (
        <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry, className }) {
  return (
    <div
      className={cn(
        "card border-rose-500/25 px-6 py-10 text-center",
        className
      )}
    >
      <p className="text-sm font-medium text-rose-500">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-xl border border-line bg-surface-2 px-4 py-2 text-sm font-semibold text-ink transition hover:border-line-strong"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}

export function SkeletonCard({ className }) {
  return (
    <div className={cn("card p-5", className)}>
      <div className="flex items-center gap-3">
        <div className="skeleton h-12 w-12 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-1/2 rounded-full" />
          <div className="skeleton h-3 w-1/3 rounded-full" />
        </div>
      </div>
      <div className="mt-5 space-y-2">
        <div className="skeleton h-3 w-full rounded-full" />
        <div className="skeleton h-3 w-4/5 rounded-full" />
      </div>
    </div>
  );
}
