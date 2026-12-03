package com.sacatucuadro.saca_tu_cuadro_backend.dto.response;

import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Equipo;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.RangoEquipo;

import java.time.LocalDateTime;

public record EquipoResponse(
        Long id,
        String nombre,
        String escudoUrl,
        String codigoInvitacion,
        Long capitanId,
        String capitanApodo,
        Integer puntos,
        RangoEquipo rango,
        Integer partidosJugados,
        Integer victorias,
        Integer empates,
        Integer derrotas,
        String zonaHabitual,
        LocalDateTime creadoEn
) {
    public static EquipoResponse fromEntity(Equipo equipo) {
        return new EquipoResponse(
                equipo.getId(),
                equipo.getNombre(),
                equipo.getEscudoUrl(),
                equipo.getCodigoInvitacion(),
                equipo.getCapitan().getId(),
                equipo.getCapitan().getApodo(),
                equipo.getPuntos(),
                equipo.getRango(),
                equipo.getPartidosJugados(),
                equipo.getVictorias(),
                equipo.getEmpates(),
                equipo.getDerrotas(),
                equipo.getZonaHabitual(),
                equipo.getCreadoEn()
        );
    }
}
