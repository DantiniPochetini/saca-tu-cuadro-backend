import { useEffect, useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  UserRound,
} from "lucide-react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { Field, Input, Select } from "../ui/Field";
import { POSICIONES } from "../../utils/format";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { getApiError } from "../../api/client";

const EMPTY = {
  nombre: "",
  apodo: "",
  email: "",
  password: "",
  posicionPreferida: "",
  distrito: "",
  telefono: "",
};

export default function EditarPerfilModal({ open, onClose }) {
  const { usuario, updatePerfil } = useAuth();
  const { success, error: toastError } = useToast();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({
      nombre: usuario?.nombre || "",
      apodo: usuario?.apodo || "",
      email: usuario?.email || "",
      password: "",
      posicionPreferida: usuario?.posicionPreferida || "",
      distrito: usuario?.distrito || "",
      telefono: usuario?.telefono || "",
    });
    setErrors({});
    setFormError("");
    setShowPassword(false);
  }, [open, usuario]);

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
    if (form.password && form.password.length < 6)
      next.password = "Usa al menos 6 caracteres o déjala vacía.";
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
        posicionPreferida: form.posicionPreferida,
        distrito: form.distrito.trim(),
        telefono: form.telefono.trim(),
      };
      if (form.password) payload.password = form.password;

      await updatePerfil(usuario?.id, payload);
      success("Tus datos se actualizaron correctamente.");
      onClose?.();
    } catch (error) {
      const apiError = getApiError(error);
      setFormError(apiError.message);
      toastError(apiError.message, "No se pudieron guardar tus datos");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Editar mis datos"
      description="Actualiza tu información de jugador. Los cambios se guardan en tu cuenta."
      icon={UserRound}
      size="md"
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="editar-perfil-form"
            loading={loading}
          >
            {!loading && <Save className="h-4 w-4" />}
            Guardar cambios
          </Button>
        </div>
      }
    >
      <form
        id="editar-perfil-form"
        onSubmit={handleSubmit}
        className="space-y-4"
        noValidate
      >
        {formError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-3 text-sm text-rose-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="leading-snug">{formError}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Nombre completo"
            htmlFor="edit-nombre"
            required
            error={errors.nombre}
          >
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                id="edit-nombre"
                placeholder="Ej. Diego Ramírez"
                className="pl-9"
                value={form.nombre}
                onChange={update("nombre")}
                autoComplete="name"
              />
            </div>
          </Field>

          <Field label="Apodo" htmlFor="edit-apodo" required error={errors.apodo}>
            <Input
              id="edit-apodo"
              placeholder="Ej. El Dieguito"
              value={form.apodo}
              onChange={update("apodo")}
              autoComplete="nickname"
            />
          </Field>
        </div>

        <Field
          label="Correo electrónico"
          htmlFor="edit-email"
          required
          error={errors.email}
        >
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              id="edit-email"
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
          label="Nueva contraseña"
          htmlFor="edit-password"
          error={errors.password}
          hint="Déjala vacía para mantener tu contraseña actual."
        >
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              id="edit-password"
              type={showPassword ? "text" : "password"}
              placeholder="Opcional"
              className="pl-9 pr-10"
              value={form.password}
              onChange={update("password")}
              autoComplete="new-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted transition hover:bg-surface-2 hover:text-ink"
              aria-label={
                showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
              }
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
            htmlFor="edit-posicion"
            required
            error={errors.posicionPreferida}
          >
            <Select
              id="edit-posicion"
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
            htmlFor="edit-distrito"
            required
            error={errors.distrito}
          >
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <Input
                id="edit-distrito"
                placeholder="Ej. Surco"
                className="pl-9"
                value={form.distrito}
                onChange={update("distrito")}
              />
            </div>
          </Field>
        </div>

        <Field
          label="Teléfono"
          htmlFor="edit-telefono"
          required
          error={errors.telefono}
          hint="Es el número con el que coordinamos los retos por WhatsApp."
        >
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              id="edit-telefono"
              type="tel"
              placeholder="Ej. 987 654 321"
              className="pl-9"
              value={form.telefono}
              onChange={update("telefono")}
              autoComplete="tel"
            />
          </div>
        </Field>
      </form>
    </Modal>
  );
}
