package com.sacatucuadro.saca_tu_cuadro_backend.dto.response;

import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.MiembroEquipo;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.EstadoMiembro;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.RolEquipo;

public record MiembroEquipoResponse(
        Long id,
        Long equipoId,
        String nombreEquipo,
        Long usuarioId,
        String apodoUsuario,
        RolEquipo rol,
        EstadoMiembro estado
) {
    public static MiembroEquipoResponse fromEntity(MiembroEquipo miembro) {
        return new MiembroEquipoResponse(
                miembro.getId(),
                miembro.getEquipo().getId(),
                miembro.getEquipo().getNombre(),
                miembro.getUsuario().getId(),
                miembro.getUsuario().getApodo(),
                miembro.getRol(),
                miembro.getEstado()
        );
    }
}
