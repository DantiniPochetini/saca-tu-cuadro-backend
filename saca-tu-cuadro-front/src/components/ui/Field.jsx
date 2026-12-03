import { cn } from "../../utils/cn";

export function Field({ label, htmlFor, error, hint, required, children, className }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted"
        >
          {label}
          {required && <span className="text-brand">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-medium text-rose-500">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }) {
  return <input className={cn("input-base", className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cn("input-base select-base", className)} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ className, ...props }) {
  return (
    <textarea className={cn("input-base min-h-[96px] resize-y", className)} {...props} />
  );
}
