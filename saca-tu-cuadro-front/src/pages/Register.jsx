import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  UserRound,
} from "lucide-react";
import AuthShell from "../components/layout/AuthShell";
import Button from "../components/ui/Button";
import { Field, Input, Select } from "../components/ui/Field";
import { POSICIONES } from "../utils/format";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { getApiError } from "../api/client";

const INITIAL = {
  nombre: "",
  apodo: "",
  email: "",
  password: "",
  posicionPreferida: "",
  distrito: "",
  telefono: "",
};

export default function Register() {
  const { register } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.nombre.trim()) next.nombre = "Ingresa tu nombre completo.";
    if (!form.apodo.trim()) next.apodo = "Elige un apodo para la cancha.";
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      next.email = "Ingresa un correo válido.";
    if (form.password.length < 6)
      next.password = "Usa al menos 6 caracteres.";
    if (!form.posicionPreferida)
      next.posicionPreferida = "Selecciona tu posición.";
    if (!form.distrito.trim()) next.distrito = "Indica tu distrito o zona.";
    if (!form.telefono.trim()) next.telefono = "Agrega un teléfono de contacto.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        nombre: form.nombre.trim(),
        apodo: form.apodo.trim(),
        email: form.email.trim(),
        password: form.password,
        posicionPreferida: form.posicionPreferida,
        distrito: form.distrito.trim(),
        telefono: form.telefono.trim(),
      };

      const user = await register(payload);
      success(
        `¡Cuenta creada, ${user.apodo || user.nombre}! Ya puedes armar tu cuadro.`
      );

      if (user.id) {
        navigate("/", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    } catch (error) {
      const apiError = getApiError(error);
      setFormError(apiError.message);
      toastError(apiError.message, "No se pudo completar el registro");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="animate-fade-up">
        <div className="mb-6">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-brand">
            Tu pase a la cancha
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-ink">
            Crea tu cuenta
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Completa tus datos de jugador y empieza a sumar puntos.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-3 text-sm text-rose-500">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="leading-snug">{formError}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre completo" htmlFor="nombre" required error={errors.nombre}>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <Input
                  id="nombre"
                  placeholder="Ej. Diego Ramírez"
                  className="pl-9"
                  value={form.nombre}
                  onChange={update("nombre")}
                  autoComplete="name"
                />
              </div>
            </Field>

            <Field label="Apodo" htmlFor="apodo" required error={errors.apodo}>
              <Input
                id="apodo"
                placeholder="Ej. El Dieguito"
                value={form.apodo}
                onChange={update("apodo")}
                autoComplete="nickname"
              />
            </Field>
          </div>

          <Field label="Correo electrónico" htmlFor="email" required error={errors.email}>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                id="email"
                type="email"
                placeholder="tucorreo@ejemplo.com"
                className="pl-9"
                value={form.email}
                onChange={update("email")}
                autoComplete="email"
              />
            </div>
          </Field>

          <Field
            label="Contraseña"
            htmlFor="password"
            required
            error={errors.password}
            hint="Mínimo 6 caracteres."
          >
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Crea una contraseña"
                className="pl-9 pr-10"
                value={form.password}
                onChange={update("password")}
                autoComplete="new-password"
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

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Posición preferida"
              htmlFor="posicion"
              required
              error={errors.posicionPreferida}
            >
              <Select
                id="posicion"
                value={form.posicionPreferida}
                onChange={update("posicionPreferida")}
              >
                <option value="">Selecciona...</option>
                {POSICIONES.map((posicion) => (
                  <option key={posicion.value} value={posicion.value}>
                    {posicion.label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              label="Distrito / zona"
              htmlFor="distrito"
              required
              error={errors.distrito}
            >
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <Input
                  id="distrito"
                  placeholder="Ej. Surco"
                  className="pl-9"
                  value={form.distrito}
                  onChange={update("distrito")}
                />
              </div>
            </Field>
          </div>

          <Field label="Teléfono" htmlFor="telefono" required error={errors.telefono}>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                id="telefono"
                type="tel"
                placeholder="Ej. 987 654 321"
                className="pl-9"
                value={form.telefono}
                onChange={update("telefono")}
                autoComplete="tel"
              />
            </div>
          </Field>

          <Button type="submit" size="lg" className="w-full" loading={loading}>
            Crear mi cuenta
            {!loading && <ArrowRight className="h-4 w-4" />}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          ¿Ya tienes cuenta?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand underline-offset-4 transition hover:underline"
          >
            Inicia sesión
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
