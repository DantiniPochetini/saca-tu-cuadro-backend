import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Swords } from "lucide-react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { Field, Input, Select, Textarea } from "../ui/Field";
import { APUESTAS, formatFechaInput, isFutureDate, toBackendDate } from "../../utils/format";
import { crearReto } from "../../api/retos";
import { getApiError } from "../../api/client";
import { useToast } from "../../context/ToastContext";

const INITIAL = {
  equipoRetadorId: "",
  equipoRetadoId: "",
  fechaPartido: "",
  cancha: "",
  apuesta: "CINCUENTA_CINCUENTA",
  mensaje: "",
};

function parseId(value) {
  return /^\d+$/.test(String(value)) ? Number(value) : value;
}

export default function CrearRetoModal({
  open,
  onClose,
  onCreated,
  equipos = [],
  ownTeams = [],
  defaultRetadorId,
  defaultRivalId,
}) {
  const { success, error: toastError } = useToast();
  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  const ownIds = useMemo(
    () => new Set(ownTeams.map((team) => String(team.id))),
    [ownTeams]
  );

  const rivals = useMemo(
    () => equipos.filter((equipo) => !ownIds.has(String(equipo.id))),
    [equipos, ownIds]
  );

  useEffect(() => {
    if (!open) return;
    setForm({
      ...INITIAL,
      equipoRetadorId: String(defaultRetadorId || ownTeams[0]?.id || ""),
      equipoRetadoId: String(defaultRivalId || ""),
    });
    setErrors({});
    setFormError("");
  }, [open, defaultRetadorId, defaultRivalId, ownTeams]);

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const next = {};
    if (!form.equipoRetadorId) next.equipoRetadorId = "Elige tu equipo.";
    if (!form.equipoRetadoId) next.equipoRetadoId = "Elige al rival.";
    if (
      form.equipoRetadorId &&
      form.equipoRetadoId &&
      form.equipoRetadorId === form.equipoRetadoId
    ) {
      next.equipoRetadoId = "El rival debe ser un equipo diferente.";
    }
    if (!form.fechaPartido) {
      next.fechaPartido = "Selecciona fecha y hora.";
    } else if (!isFutureDate(form.fechaPartido)) {
      next.fechaPartido = "La fecha del partido debe ser futura.";
    }
    if (!form.cancha.trim()) next.cancha = "Indica la cancha.";
    if (!form.apuesta) next.apuesta = "Selecciona la apuesta.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      const reto = await crearReto({
        equipoRetadorId: parseId(form.equipoRetadorId),
        equipoRetadoId: parseId(form.equipoRetadoId),
        fechaPartido: toBackendDate(form.fechaPartido),
        cancha: form.cancha.trim(),
        apuesta: form.apuesta,
        mensaje: form.mensaje.trim(),
      });
      success("Reto enviado. Ahora espera la respuesta del capitán rival.");
      onCreated?.(reto);
      onClose?.();
    } catch (error) {
      const apiError = getApiError(error);
      setFormError(apiError.message);
      toastError(apiError.message, "No se pudo enviar el reto");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title="Nuevo reto"
      description="Elige a tu rival, define la cancha y deja claro qué está en juego."
      icon={Swords}
      closeOnBackdrop={!loading}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" form="crear-reto-form" loading={loading}>
            Enviar reto
          </Button>
        </div>
      }
    >
      <form id="crear-reto-form" onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-3 text-sm text-rose-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="leading-snug">{formError}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Tu equipo (retador)"
            htmlFor="reto-retador"
            required
            error={errors.equipoRetadorId}
          >
            <Select
              id="reto-retador"
              value={form.equipoRetadorId}
              onChange={update("equipoRetadorId")}
            >
              <option value="">Selecciona...</option>
              {ownTeams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.nombre}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Rival (retado)"
            htmlFor="reto-retado"
            required
            error={errors.equipoRetadoId}
          >
            <Select
              id="reto-retado"
              value={form.equipoRetadoId}
              onChange={update("equipoRetadoId")}
            >
              <option value="">Selecciona...</option>
              {rivals.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.nombre}
                  {team.zonaHabitual ? ` · ${team.zonaHabitual}` : ""}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Fecha y hora"
            htmlFor="reto-fecha"
            required
            error={errors.fechaPartido}
            hint="Debe ser una fecha futura."
          >
            <Input
              id="reto-fecha"
              type="datetime-local"
              value={form.fechaPartido}
              min={formatFechaInput(new Date(Date.now() + 5 * 60000))}
              onChange={update("fechaPartido")}
            />
          </Field>

          <Field
            label="Apuesta"
            htmlFor="reto-apuesta"
            required
            error={errors.apuesta}
          >
            <Select
              id="reto-apuesta"
              value={form.apuesta}
              onChange={update("apuesta")}
            >
              {Object.entries(APUESTAS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Cancha" htmlFor="reto-cancha" required error={errors.cancha}>
          <Input
            id="reto-cancha"
            placeholder="Ej. Complejo Deportivo Surco, cancha 2"
            value={form.cancha}
            onChange={update("cancha")}
          />
        </Field>

        <Field
          label="Mensaje para el rival"
          htmlFor="reto-mensaje"
          hint="Opcional. Un reto con estilo siempre se recuerda."
        >
          <Textarea
            id="reto-mensaje"
            placeholder="Ej. Llevamos los petos. Que no se les olvide el hielo..."
            value={form.mensaje}
            onChange={update("mensaje")}
            maxLength={280}
          />
        </Field>

        <div className="rounded-xl border border-accent/25 bg-accent/8 px-3.5 py-2.5 text-[11px] leading-snug text-muted">
          <b className="text-ink">Doble confirmación:</b> cuando se juegue el
          partido, ambos capitanes deberán registrar el mismo marcador para que
          quede finalizado.
        </div>
      </form>
    </Modal>
  );
}
