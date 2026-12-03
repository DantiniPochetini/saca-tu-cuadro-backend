import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import AuthShell from "../components/layout/AuthShell";
import Button from "../components/ui/Button";
import { Field, Input } from "../components/ui/Field";
import { UserAvatar } from "../components/ui/Avatar";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getApiError } from "../api/client";

export default function Login() {
  const { login, usuariosGuardados, switchUser } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const from = location.state?.from || "/";

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!form.email.trim() || !form.password) {
      setFormError("Ingresa tu correo y contraseña para continuar.");
      return;
    }

    setLoading(true);
    try {
      const user = await login(form.email.trim(), form.password);
      success(`¡Bienvenido de vuelta, ${user.apodo || user.nombre}!`);
      navigate(from, { replace: true });
    } catch (error) {
      const apiError = getApiError(error);
      setFormError(apiError.message);
      toastError(apiError.message, "No se pudo iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (user) => {
    switchUser(user);
    success(`Sesión iniciada como ${user.apodo || user.nombre}.`);
    navigate("/");
  };

  return (
    <AuthShell>
      <div className="animate-fade-up">
        <div className="mb-7">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-brand">
            Bienvenido a la cancha
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
            Inicia sesión
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Entra para gestionar tus equipos, retos y posición en el ranking.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-3 text-sm text-rose-500">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="leading-snug">{formError}</span>
            </div>
          )}

          <Field label="Correo electrónico" htmlFor="email" required>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="tucorreo@ejemplo.com"
                className="pl-9"
                value={form.email}
                onChange={update("email")}
                required
              />
            </div>
          </Field>

          <Field label="Contraseña" htmlFor="password" required>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Tu contraseña"
                className="pl-9 pr-10"
                value={form.password}
                onChange={update("password")}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-surface-2 hover:text-ink"
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </Field>

          <Button type="submit" size="lg" className="w-full" loading={loading}>
            Entrar a la cancha
            {!loading && <ArrowRight className="h-4 w-4" />}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          ¿Aún no tienes cuadro?{" "}
          <Link
            to="/registro"
            className="font-semibold text-brand underline-offset-4 transition hover:underline"
          >
            Crea tu cuenta
          </Link>
        </p>

        {usuariosGuardados.length > 0 && (
          <div className="mt-8">
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px flex-1 bg-line" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
                Cambio rápido
              </span>
              <span className="h-px flex-1 bg-line" />
            </div>
            <div className="space-y-2">
              {usuariosGuardados.slice(0, 4).map((user) => (
                <button
                  key={user.id ?? user.email}
                  type="button"
                  onClick={() => handleQuickLogin(user)}
                  className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface/60 p-2.5 text-left transition hover:border-line-strong hover:bg-surface-2"
                >
                  <UserAvatar user={user} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {user.apodo || user.nombre}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {user.email}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-muted" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </AuthShell>
  );
}
