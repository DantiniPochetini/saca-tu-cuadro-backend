import { useEffect, useState } from "react";
import { AlertCircle, ShieldPlus } from "lucide-react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { Field, Input } from "../ui/Field";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { crearEquipo } from "../../api/equipos";
import { getApiError } from "../../api/client";

const INITIAL = { nombre: "", escudoUrl: "", zonaHabitual: "" };

export default function CrearEquipoModal({ open, onClose, onCreated }) {
  const { userId } = useAuth();
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(INITIAL);
      setErrors({});
      setFormError("");
    }
  }, [open]);

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const next = {};
    if (!form.nombre.trim()) next.nombre = "Ponle un nombre a tu cuadro.";
    if (!form.zonaHabitual.trim())
      next.zonaHabitual = "Indica la zona donde juegan.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (!userId) {
      setFormError(
        "No encontramos tu ID de usuario. Vuelve a iniciar sesión para crear un equipo."
      );
      return;
    }

    setLoading(true);
    try {
      const equipo = await crearEquipo({
        nombre: form.nombre.trim(),
        escudoUrl: form.escudoUrl.trim() || null,
        capitanId: userId,
        zonaHabitual: form.zonaHabitual.trim(),
      });
      success(`¡${equipo.nombre || "Tu equipo"} ya está en la cancha!`);
      onCreated?.(equipo);
      onClose?.();
    } catch (error) {
      const apiError = getApiError(error);
      setFormError(apiError.message);
      toastError(apiError.message, "No se pudo crear el equipo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title="Crear equipo"
      description="Arma tu cuadro y empieza a retar. Recuerda: un capitán puede tener hasta 3 equipos."
      icon={ShieldPlus}
      closeOnBackdrop={!loading}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            form="crear-equipo-form"
            loading={loading}
          >
            Crear equipo
          </Button>
        </div>
      }
    >
      <form id="crear-equipo-form" onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-3 text-sm text-rose-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="leading-snug">{formError}</span>
          </div>
        )}

        <Field label="Nombre del equipo" htmlFor="equipo-nombre" required error={errors.nombre}>
          <Input
            id="equipo-nombre"
            placeholder="Ej. Los Galácticos del Barrio"
            value={form.nombre}
            onChange={update("nombre")}
            maxLength={60}
          />
        </Field>

        <Field
          label="Zona habitual"
          htmlFor="equipo-zona"
          required
          error={errors.zonaHabitual}
        >
          <Input
            id="equipo-zona"
            placeholder="Ej. Cancha 7 de Surco"
            value={form.zonaHabitual}
            onChange={update("zonaHabitual")}
          />
        </Field>

        <Field
          label="URL del escudo"
          htmlFor="equipo-escudo"
          hint="Opcional. Pega un enlace directo a una imagen."
        >
          <Input
            id="equipo-escudo"
            type="url"
            placeholder="https://..."
            value={form.escudoUrl}
            onChange={update("escudoUrl")}
          />
        </Field>
      </form>
    </Modal>
  );
}
