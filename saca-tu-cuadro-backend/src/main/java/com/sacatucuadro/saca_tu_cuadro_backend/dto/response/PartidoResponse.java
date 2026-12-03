package com.sacatucuadro.saca_tu_cuadro_backend.dto.response;

import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Partido;

import java.time.LocalDateTime;

public record PartidoResponse(
        Long id,
        Long retoId,
        Integer golesRetador,
        Integer golesRetado,
        Long reportadoPorId,
        Boolean confirmadoPorRetador,
        Boolean confirmadoPorRetado,
        Integer variacionRetador,
        Integer variacionRetado,
        Boolean finalizado,
        LocalDateTime actualizadoEn
) {
    public static PartidoResponse fromEntity(Partido partido) {
        return new PartidoResponse(
                partido.getId(),
                partido.getReto().getId(),
                partido.getGolesRetador(),
                partido.getGolesRetado(),
                partido.getReportadoPor() != null ? partido.getReportadoPor().getId() : null,
                partido.getConfirmadoPorRetador(),
                partido.getConfirmadoPorRetado(),
                partido.getVariacionRetador(),
                partido.getVariacionRetado(),
                partido.getFinalizado(),
                partido.getActualizadoEn()
        );
    }
}
