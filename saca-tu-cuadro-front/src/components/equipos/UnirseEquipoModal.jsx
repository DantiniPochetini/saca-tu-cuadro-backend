import { useEffect, useState } from "react";
import { AlertCircle, KeyRound } from "lucide-react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { Field, Input } from "../ui/Field";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { unirseAEquipo } from "../../api/equipos";
import { getApiError } from "../../api/client";

export default function UnirseEquipoModal({ open, onClose, onJoined }) {
  const { userId } = useAuth();
  const { success, error: toastError } = useToast();
  const [codigo, setCodigo] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setCodigo("");
      setFormError("");
    }
  }, [open]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (!codigo.trim()) {
      setFormError("Ingresa el código de invitación.");
      return;
    }
    if (!userId) {
      setFormError("Vuelve a iniciar sesión para unirte a un equipo.");
      return;
    }

    setLoading(true);
    try {
      const equipo = await unirseAEquipo(codigo.trim().toUpperCase(), userId);
      success(`¡Ya eres parte de ${equipo.nombre || "tu nuevo equipo"}!`);
      onJoined?.(equipo);
      onClose?.();
    } catch (error) {
      const apiError = getApiError(error);
      setFormError(apiError.message);
      toastError(apiError.message, "No se pudo unir al equipo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title="Unirme a un equipo"
      description="Pide el código de invitación al capitán del equipo y úsalo aquí."
      icon={KeyRound}
      closeOnBackdrop={!loading}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" form="unirse-equipo-form" loading={loading}>
            Unirme
          </Button>
        </div>
      }
    >
      <form id="unirse-equipo-form" onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-3 text-sm text-rose-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="leading-snug">{formError}</span>
          </div>
        )}

        <Field
          label="Código de invitación"
          htmlFor="codigo-invitacion"
          hint="Ejemplo: CUADRO-2026. No distingue mayúsculas."
          required
        >
          <Input
            id="codigo-invitacion"
            placeholder="Ingresa el código"
            value={codigo}
            onChange={(event) => setCodigo(event.target.value.toUpperCase())}
            autoCapitalize="characters"
            className="font-display text-lg font-bold uppercase tracking-[0.18em]"
          />
        </Field>
      </form>
    </Modal>
  );
}
