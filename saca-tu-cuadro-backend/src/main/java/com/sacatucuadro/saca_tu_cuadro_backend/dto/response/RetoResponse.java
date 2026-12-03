package com.sacatucuadro.saca_tu_cuadro_backend.dto.response;

import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Partido;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Reto;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Usuario;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.ApuestaCancha;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.EstadoReto;

import java.time.LocalDateTime;

public record RetoResponse(
        Long id,
        Long equipoRetadorId,
        String equipoRetadorNombre,
        Long equipoRetadoId,
        String equipoRetadoNombre,
        Long capitanRetadorId,
        String capitanRetadorApodo,
        String capitanRetadorTelefono,
        Long capitanRetadoId,
        String capitanRetadoApodo,
        String capitanRetadoTelefono,
        LocalDateTime fechaPartido,
        String cancha,
        ApuestaCancha apuesta,
        String mensaje,
        EstadoReto estado,
        LocalDateTime creadoEn,
        Integer golesRetador,
        Integer golesRetado,
        Boolean confirmadoPorRetador,
        Boolean confirmadoPorRetado,
        Boolean finalizado
) {
    public static RetoResponse fromEntity(Reto reto) {
        return fromEntity(reto, null);
    }

    public static RetoResponse fromEntity(Reto reto, Partido partido) {
        Usuario capitanRetador = reto.getEquipoRetador().getCapitan();
        Usuario capitanRetado = reto.getEquipoRetado().getCapitan();
        boolean marcadorReportado = partido != null
                && (partido.getReportadoPor() != null
                || Boolean.TRUE.equals(partido.getConfirmadoPorRetador())
                || Boolean.TRUE.equals(partido.getConfirmadoPorRetado()));
        return new RetoResponse(
                reto.getId(),
                reto.getEquipoRetador().getId(),
                reto.getEquipoRetador().getNombre(),
                reto.getEquipoRetado().getId(),
                reto.getEquipoRetado().getNombre(),
                capitanRetador.getId(),
                capitanRetador.getApodo(),
                capitanRetador.getTelefono(),
                capitanRetado.getId(),
                capitanRetado.getApodo(),
                capitanRetado.getTelefono(),
                reto.getFechaPartido(),
                reto.getCancha(),
                reto.getApuesta(),
                reto.getMensaje(),
                reto.getEstado(),
                reto.getCreadoEn(),
                marcadorReportado ? partido.getGolesRetador() : null,
                marcadorReportado ? partido.getGolesRetado() : null,
                partido != null ? partido.getConfirmadoPorRetador() : null,
                partido != null ? partido.getConfirmadoPorRetado() : null,
                partido != null ? partido.getFinalizado() : false
        );
    }
}
