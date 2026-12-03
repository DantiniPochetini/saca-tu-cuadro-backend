export function unwrapData(payload) {
  let value = payload;
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    value.data !== undefined
  ) {
    value = value.data;
  }
  return value;
}

export function toList(payload) {
  const value = unwrapData(payload);
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return value == null ? [] : [value];

  const candidate =
    value.content ||
    value.items ||
    value.resultados ||
    value.result ||
    value.ranking ||
    value.equipos ||
    value.retos ||
    value.miembros ||
    value.usuarios;

  if (Array.isArray(candidate)) return candidate;
  return [value];
}

const str = (value) => (value === undefined || value === null ? "" : String(value));
const num = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};
const upper = (value) => str(value).trim().toUpperCase();

export function normalizeUsuario(raw) {
  const source = raw && typeof raw === "object" ? raw : {};
  const { password, ...safeSource } = source;
  return {
    ...safeSource,
    id: source.id ?? source.usuarioId ?? source.userId ?? source.uid ?? null,
    nombre: str(source.nombre ?? source.name),
    apodo: str(source.apodo ?? source.apodoUsuario ?? source.nombre ?? source.name),
    email: str(source.email),
    telefono: str(source.telefono ?? source.phone),
    distrito: str(source.distrito),
    posicionPreferida: upper(source.posicionPreferida ?? source.posicion),
    rol: upper(source.rol),
  };
}

export function normalizeRanking(raw) {
  const source = raw || {};
  const equipo = source.equipo || {};
  return {
    ...source,
    id: source.id ?? source.rankingId ?? source.equipoId,
    posicion: num(source.posicion ?? source.pos),
    equipoId: source.equipoId ?? equipo.id ?? null,
    nombre: str(
      source.nombre ?? source.nombreEquipo ?? equipo.nombre ?? source.equipoNombre
    ),
    escudoUrl: source.escudoUrl ?? source.escudo ?? equipo.escudoUrl ?? "",
    rango: upper(source.rango),
    puntos: num(source.puntos),
    partidosJugados: num(source.partidosJugados ?? source.partidos),
    victorias: num(source.victorias),
    empates: num(source.empates),
    derrotas: num(source.derrotas),
    zonaHabitual: str(source.zonaHabitual ?? source.zona ?? equipo.zonaHabitual),
    capitanApodo: str(
      source.capitanApodo ?? source.capitan ?? source.apodoCapitan ?? equipo.capitanApodo
    ),
  };
}

export function normalizeEquipo(raw) {
  const source = raw || {};
  return {
    ...source,
    id: source.id ?? source.equipoId ?? null,
    nombre: str(source.nombre ?? source.nombreEquipo),
    escudoUrl: source.escudoUrl ?? source.escudo ?? "",
    capitanId: source.capitanId ?? source.capitan?.id ?? null,
    capitanApodo: str(
      source.capitanApodo ?? source.capitan?.apodo ?? source.apodoCapitan
    ),
    zonaHabitual: str(source.zonaHabitual ?? source.zona),
    codigoInvitacion: str(
      source.codigoInvitacion ?? source.codigo ?? source.codigoInvite
    ),
    totalMiembros: num(
      source.totalMiembros ?? source.cantidadMiembros ?? source.miembros?.length
    ),
    miembros: Array.isArray(source.miembros) ? source.miembros : [],
    estado: upper(source.estado),
    rol: upper(source.rol),
  };
}

export function normalizeMiembro(raw) {
  const source = raw || {};
  return {
    ...source,
    id: source.id ?? source.miembroId ?? null,
    equipoId: source.equipoId ?? null,
    nombreEquipo: str(source.nombreEquipo),
    usuarioId: source.usuarioId ?? source.usuario?.id ?? null,
    apodoUsuario: str(
      source.apodoUsuario ?? source.apodo ?? source.usuario?.apodo
    ),
    rol: upper(source.rol ?? source.rolEquipo),
    estado: upper(source.estado ?? source.estadoMiembro),
  };
}

export function normalizeReto(raw) {
  const source = raw || {};
  const retador = source.equipoRetador || {};
  const retado = source.equipoRetado || {};
  const marcador = source.marcador || {};

  const golesRetador =
    source.golesRetador ?? marcador.golesRetador ?? marcador.golesEquipoRetador;
  const golesRetado =
    source.golesRetado ?? marcador.golesRetado ?? marcador.golesEquipoRetado;

  const estado = upper(source.estado ?? source.estadoReto);
  const finalizado =
    source.finalizado === true ||
    estado === "FINALIZADO" ||
    estado === "FINALIZADA";

  return {
    ...source,
    id: source.id ?? source.retoId ?? null,
    equipoRetadorId: source.equipoRetadorId ?? retador.id ?? null,
    equipoRetadoId: source.equipoRetadoId ?? retado.id ?? null,
    equipoRetadorNombre: str(
      source.equipoRetadorNombre ??
        source.nombreEquipoRetador ??
        retador.nombre ??
        source.nombreRetador
    ),
    equipoRetadoNombre: str(
      source.equipoRetadoNombre ??
        source.nombreEquipoRetado ??
        retado.nombre ??
        source.nombreRetado
    ),
    equipoRetadorEscudo:
      source.equipoRetadorEscudo ?? source.escudoRetador ?? retador.escudoUrl ?? "",
    equipoRetadoEscudo:
      source.equipoRetadoEscudo ?? source.escudoRetado ?? retado.escudoUrl ?? "",
    capitanRetadorId:
      source.capitanRetadorId ?? source.capitanIdRetador ?? retador.capitanId ?? null,
    capitanRetadorApodo: str(
      source.capitanRetadorApodo ?? source.apodoCapitanRetador ?? retador.capitanApodo
    ),
    capitanRetadorTelefono: str(
      source.capitanRetadorTelefono ?? source.telefonoCapitanRetador ?? retador.capitanTelefono
    ),
    capitanRetadoId:
      source.capitanRetadoId ?? source.capitanIdRetado ?? retado.capitanId ?? null,
    capitanRetadoApodo: str(
      source.capitanRetadoApodo ?? source.apodoCapitanRetado ?? retado.capitanApodo
    ),
    capitanRetadoTelefono: str(
      source.capitanRetadoTelefono ?? source.telefonoCapitanRetado ?? retado.capitanTelefono
    ),
    fechaPartido: source.fechaPartido ?? source.fecha ?? null,
    cancha: str(source.cancha),
    apuesta: upper(source.apuesta),
    mensaje: str(source.mensaje),
    estado: estado || (finalizado ? "FINALIZADO" : "PENDIENTE"),
    finalizado,
    golesRetador: golesRetador ?? null,
    golesRetado: golesRetado ?? null,
    confirmadoRetador: Boolean(
      source.confirmadoRetador ??
        source.confirmadoPorRetador ??
        source.marcadorConfirmadoRetador
    ),
    confirmadoRetado: Boolean(
      source.confirmadoRetado ??
        source.confirmadoPorRetado ??
        source.marcadorConfirmadoRetado
    ),
  };
}
