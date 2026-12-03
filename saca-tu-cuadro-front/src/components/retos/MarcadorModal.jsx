import { useEffect, useState } from "react";
import { AlertCircle, ClipboardCheck } from "lucide-react";
import Modal from "../ui/Modal";
import Button from "../ui/Button";
import { Field, Input } from "../ui/Field";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { registrarMarcador } from "../../api/partidos";
import { getApiError } from "../../api/client";

function parseScore(value) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 ? number : null;
}

export default function MarcadorModal({ open, reto, onClose, onConfirmed }) {
  const { userId } = useAuth();
  const { success, info, error: toastError } = useToast();
  const [golesRetador, setGolesRetador] = useState("");
  const [golesRetado, setGolesRetado] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setGolesRetador(
      reto?.golesRetador !== null && reto?.golesRetador !== undefined
        ? String(reto.golesRetador)
        : ""
    );
    setGolesRetado(
      reto?.golesRetado !== null && reto?.golesRetado !== undefined
        ? String(reto.golesRetado)
        : ""
    );
    setFormError("");
  }, [open, reto]);

  if (!reto) return null;

  const retador = reto.equipoRetadorNombre || "Equipo retador";
  const retado = reto.equipoRetadoNombre || "Equipo retado";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const local = parseScore(golesRetador);
    const visitante = parseScore(golesRetado);

    if (local === null || visitante === null) {
      setFormError("Ingresa un marcador válido con números enteros desde 0.");
      return;
    }
    if (!userId) {
      setFormError("No encontramos tu usuario. Vuelve a iniciar sesión.");
      return;
    }

    setLoading(true);
    try {
      const result = await registrarMarcador(reto.id, {
        usuarioId: userId,
        golesRetador: local,
        golesRetado: visitante,
      });

      if (result.finalizado) {
        success(
          result.mensaje || "Marcador confirmado. ¡Partido finalizado!",
          "Resultado cerrado"
        );
      } else {
        info(
          result.mensaje ||
            "Marcador registrado. Falta que el capitán rival confirme el mismo resultado.",
          "Pendiente de confirmación"
        );
      }

      const confirmedReto = {
        ...reto,
        golesRetador: result.golesRetador ?? local,
        golesRetado: result.golesRetado ?? visitante,
        confirmadoRetador:
          result.confirmadoRetador || reto.confirmadoRetador || false,
        confirmadoRetado:
          result.confirmadoRetado || reto.confirmadoRetado || false,
        finalizado: Boolean(result.finalizado || reto.finalizado),
        estado: result.finalizado ? "FINALIZADO" : reto.estado,
      };

      onConfirmed?.({ ...result, reto: confirmedReto });
      onClose?.();
    } catch (error) {
      const apiError = getApiError(error);
      setFormError(apiError.message);
      toastError(apiError.message, "No se pudo registrar el marcador");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={loading ? undefined : onClose}
      title="Registrar marcador"
      description="Ingresa el resultado final. Ambos capitanes deben coincidir para cerrar el partido."
      icon={ClipboardCheck}
      closeOnBackdrop={!loading}
      footer={
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" form="marcador-form" loading={loading}>
            Confirmar resultado
          </Button>
        </div>
      }
    >
      <form id="marcador-form" onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/25 bg-rose-500/8 px-3.5 py-3 text-sm text-rose-500">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="leading-snug">{formError}</span>
          </div>
        )}

        {reto.golesRetador !== null && reto.golesRetado !== null && (
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 px-3.5 py-2.5 text-[11px] leading-snug text-amber-600 dark:text-amber-300">
            Ya existe un marcador registrado ({reto.golesRetador} -{" "}
            {reto.golesRetado}). Si tu resultado coincide, el partido quedará
            finalizado.
          </div>
        )}

        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
          <Field label={retador} htmlFor="goles-retador" className="min-w-0">
            <Input
              id="goles-retador"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              placeholder="0"
              className="text-center font-display text-2xl font-bold"
              value={golesRetador}
              onChange={(event) => setGolesRetador(event.target.value)}
            />
          </Field>
          <span className="pb-3 font-display text-lg font-bold text-muted">-</span>
          <Field label={retado} htmlFor="goles-retado" className="min-w-0">
            <Input
              id="goles-retado"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              placeholder="0"
              className="text-center font-display text-2xl font-bold"
              value={golesRetado}
              onChange={(event) => setGolesRetado(event.target.value)}
            />
          </Field>
        </div>

        <p className="rounded-xl border border-line bg-surface-2/60 px-3.5 py-2.5 text-[11px] leading-snug text-muted">
          Si el marcador no coincide con el que registre el otro capitán, el
          sistema rechazará la confirmación y te avisará para corregirlo.
        </p>
      </form>
    </Modal>
  );
}
