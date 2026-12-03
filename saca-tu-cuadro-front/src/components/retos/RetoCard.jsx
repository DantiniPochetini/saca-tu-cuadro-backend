import { Link } from "react-router-dom";
import {
  CalendarDays,
  Check,
  ClipboardCheck,
  Clock,
  MapPin,
  MessageCircle,
  Swords,
  X,
} from "lucide-react";
import { TeamCrest } from "../ui/Avatar";
import { ApuestaBadge, EstadoBadge } from "../ui/Badges";
import Button from "../ui/Button";
import { useAuth } from "../../context/AuthContext";
import { formatFecha } from "../../utils/format";
import { whatsappContactLink } from "../../utils/contacto";
import { cn } from "../../utils/cn";

function TeamSide({ name, crest, equipoId, align = "left", highlight = false }) {
  const content = (
    <>
      <TeamCrest name={name} src={crest} size="md" />
      <p
        className={cn(
          "mt-1.5 max-w-[120px] truncate text-center text-xs font-bold sm:max-w-[160px] sm:text-sm",
          highlight ? "text-brand" : "text-ink"
        )}
      >
        {name}
      </p>
      {equipoId && (
        <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
          {highlight ? "Tu equipo" : "Equipo"}
        </span>
      )}
    </>
  );

  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center",
        align === "left" ? "sm:items-start" : "sm:items-end"
      )}
    >
      {equipoId ? (
        <Link
          to={`/equipos/${equipoId}`}
          className="flex flex-col items-center transition hover:opacity-80"
        >
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}

export default function RetoCard({
  reto,
  currentUserId,
  teamMap = {},
  myTeamIds = [],
  onAccept,
  onReject,
  onMarcador,
  busy = false,
  perspectiveTeamId,
  localConfirmed = false,
}) {
  const { usuario } = useAuth();
  const retadorTeam = teamMap[reto.equipoRetadorId] || {};
  const retadoTeam = teamMap[reto.equipoRetadoId] || {};
  const retadorName =
    reto.equipoRetadorNombre || retadorTeam.nombre || "Equipo retador";
  const retadoName =
    reto.equipoRetadoNombre || retadoTeam.nombre || "Equipo retado";

  const capitanRetador =
    reto.capitanRetadorId ?? retadorTeam.capitanId ?? null;
  const capitanRetado = reto.capitanRetadoId ?? retadoTeam.capitanId ?? null;

  const isRetadorCaptain =
    Boolean(currentUserId) && String(capitanRetador) === String(currentUserId);
  const isRetadoCaptain =
    Boolean(currentUserId) && String(capitanRetado) === String(currentUserId);

  const isPending = reto.estado === "PENDIENTE";
  const isAccepted = reto.estado === "ACEPTADO";
  const hasScore = reto.golesRetador !== null && reto.golesRetado !== null;
  const showScore = hasScore || reto.finalizado;

  const canRespond =
    isPending && isRetadoCaptain && Boolean(onAccept || onReject);
  const canScore =
    isAccepted &&
    !reto.finalizado &&
    (isRetadorCaptain || isRetadoCaptain) &&
    Boolean(onMarcador);

  const alreadyConfirmed =
    localConfirmed ||
    (isRetadorCaptain
      ? reto.confirmadoRetador
      : isRetadoCaptain
        ? reto.confirmadoRetado
        : false);

  const isRetadorMine = myTeamIds.some(
    (id) => String(id) === String(reto.equipoRetadorId)
  );
  const isRetadoMine = myTeamIds.some(
    (id) => String(id) === String(reto.equipoRetadoId)
  );

  const showContact =
    isAccepted && !reto.finalizado && (isRetadorCaptain || isRetadoCaptain);
  const myTeamName = isRetadorCaptain ? retadorName : retadoName;
  const rivalTeamName = isRetadorCaptain ? retadoName : retadorName;
  const rivalPhone = isRetadorCaptain
    ? reto.capitanRetadoTelefono
    : reto.capitanRetadorTelefono;
  const contactLink = showContact
    ? whatsappContactLink(reto, {
        usuario,
        phone: rivalPhone,
        teamName: myTeamName,
        rivalName: rivalTeamName,
      })
    : null;

  return (
    <article
      className={cn(
        "card overflow-hidden transition-all duration-300 hover:border-line-strong",
        perspectiveTeamId &&
          String(perspectiveTeamId) === String(reto.equipoRetadorId) &&
          "border-brand/25"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 bg-surface-2/45 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <EstadoBadge estado={reto.estado} />
          <span className="flex items-center gap-1 text-[11px] text-muted">
            <CalendarDays className="h-3.5 w-3.5" />
            {formatFecha(reto.fechaPartido)}
          </span>
        </div>
        <ApuestaBadge apuesta={reto.apuesta} />
      </div>

      <div className="p-4">
        <div className="flex items-center gap-2 sm:gap-4">
          <TeamSide
            name={retadorName}
            crest={reto.equipoRetadorEscudo}
            equipoId={reto.equipoRetadorId}
            highlight={isRetadorMine}
          />

          <div className="flex w-20 shrink-0 flex-col items-center sm:w-28">
            {showScore ? (
              <>
                <div className="flex items-baseline gap-1.5 font-display text-2xl font-bold text-ink sm:text-3xl">
                  <span>{reto.golesRetador ?? 0}</span>
                  <span className="text-sm text-muted">-</span>
                  <span>{reto.golesRetado ?? 0}</span>
                </div>
                <span
                  className={cn(
                    "mt-1 flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em]",
                    reto.finalizado
                      ? "bg-cyan-500/12 text-cyan-600 dark:text-cyan-300"
                      : "bg-amber-500/12 text-amber-600 dark:text-amber-300"
                  )}
                >
                  {reto.finalizado ? (
                    <>
                      <Check className="h-3 w-3" /> Final
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3" /> Pendiente
                    </>
                  )}
                </span>
              </>
            ) : (
              <>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface-2 text-brand sm:h-11 sm:w-11">
                  <Swords className="h-5 w-5" />
                </span>
                <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-muted">
                  VS
                </span>
              </>
            )}
          </div>

          <TeamSide
            name={retadoName}
            crest={reto.equipoRetadoEscudo}
            equipoId={reto.equipoRetadoId}
            align="right"
            highlight={isRetadoMine}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t border-line/60 pt-3 text-[11px] text-muted sm:justify-start">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {reto.cancha || "Cancha por definir"}
          </span>
          {reto.mensaje && (
            <span className="max-w-full truncate italic sm:max-w-md">
              “{reto.mensaje}”
            </span>
          )}
        </div>

        {hasScore && !reto.finalizado && (
          <p className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/8 px-3 py-2 text-[11px] leading-snug text-amber-600 dark:text-amber-300">
            Marcador registrado. Falta la confirmación del capitán rival para
            cerrar el partido.
          </p>
        )}
      </div>

      {(canRespond || canScore || (isPending && isRetadorCaptain) || (isAccepted && !reto.finalizado)) && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line/70 bg-surface-2/40 px-4 py-3">
          {isPending && isRetadorCaptain && !canRespond && (
            <span className="mr-auto flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <Clock className="h-3.5 w-3.5" />
              Esperando respuesta del rival
            </span>
          )}

          {canRespond && (
            <>
              <Button
                variant="danger"
                size="sm"
                onClick={() => onReject?.(reto)}
                disabled={busy}
              >
                <X className="h-4 w-4" />
                Rechazar
              </Button>
              <Button size="sm" onClick={() => onAccept?.(reto)} loading={busy}>
                {!busy && <Check className="h-4 w-4" />}
                Aceptar reto
              </Button>
            </>
          )}

          {canScore && (
            <>
              {alreadyConfirmed ? (
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-300">
                  <Clock className="h-3.5 w-3.5" />
                  Ya enviaste tu marcador. Esperando al rival.
                </span>
              ) : (
                <Button
                  size="sm"
                  variant={hasScore ? "gold" : "primary"}
                  onClick={() => onMarcador?.(reto)}
                >
                  <ClipboardCheck className="h-4 w-4" />
                  {hasScore ? "Confirmar marcador" : "Registrar marcador"}
                </Button>
              )}
            </>
          )}

          {showContact && (
            <a
              href={contactLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface-2/80 px-3 text-sm font-semibold text-ink transition hover:border-line-strong hover:bg-surface-2"
              title={
                rivalPhone
                  ? "Escribir al capitán rival por WhatsApp"
                  : "Coordinar por WhatsApp"
              }
            >
              <MessageCircle className="h-4 w-4" />
              Coordinar
            </a>
          )}

          {isAccepted && !reto.finalizado && !canScore && (
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
              <Clock className="h-3.5 w-3.5" />
              Solo los capitanes pueden registrar el marcador
            </span>
          )}
        </div>
      )}
    </article>
  );
}
