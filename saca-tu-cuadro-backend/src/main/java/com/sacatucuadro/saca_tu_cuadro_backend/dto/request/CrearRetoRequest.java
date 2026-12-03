package com.sacatucuadro.saca_tu_cuadro_backend.dto.request;

import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.ApuestaCancha;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record CrearRetoRequest(
        @NotNull Long equipoRetadorId,
        @NotNull Long equipoRetadoId,
        @NotNull @Future LocalDateTime fechaPartido,
        @NotBlank String cancha,
        @NotNull ApuestaCancha apuesta,
        String mensaje
) {}