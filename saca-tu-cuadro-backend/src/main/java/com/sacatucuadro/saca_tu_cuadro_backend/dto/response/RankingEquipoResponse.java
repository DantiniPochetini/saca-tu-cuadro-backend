package com.sacatucuadro.saca_tu_cuadro_backend.dto.response;

import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.RangoEquipo;

public record RankingEquipoResponse(
        int posicion,
        Long equipoId,
        String nombre,
        String escudoUrl,
        RangoEquipo rango,
        Integer puntos,
        Integer partidosJugados,
        Integer victorias,
        Integer empates,
        Integer derrotas,
        String zonaHabitual,
        String capitanApodo
) {}
