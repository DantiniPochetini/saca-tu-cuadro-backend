import { Loader2 } from "lucide-react";
import { cn } from "../../utils/cn";

const VARIANTS = {
  primary:
    "bg-gradient-to-r from-emerald-500 via-emerald-400 to-cyan-400 text-emerald-950 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:brightness-110 active:brightness-95",
  secondary:
    "border border-line bg-surface-2/80 text-ink hover:border-line-strong hover:bg-surface-2",
  outline:
    "border border-line-strong bg-transparent text-brand hover:bg-brand/10",
  ghost: "text-muted hover:bg-surface-2 hover:text-ink",
  danger:
    "border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-300 hover:bg-rose-500/20",
  gold:
    "bg-gradient-to-r from-amber-300 to-yellow-400 text-amber-950 shadow-lg shadow-amber-500/20 hover:brightness-105",
  dark: "bg-ink text-bg hover:opacity-90",
};

const SIZES = {
  xs: "h-8 gap-1.5 rounded-lg px-2.5 text-xs",
  sm: "h-9 gap-1.5 rounded-xl px-3 text-sm",
  md: "h-11 gap-2 rounded-xl px-4 text-sm",
  lg: "h-12 gap-2 rounded-2xl px-5 text-[15px]",
  icon: "h-10 w-10 rounded-xl",
};

export default function Button({
  as: Component = "button",
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  ...props
}) {
  return (
    <Component
      className={cn(
        "inline-flex select-none items-center justify-center font-semibold tracking-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:cursor-not-allowed disabled:opacity-55",
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </Component>
  );
}
