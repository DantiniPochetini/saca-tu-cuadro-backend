package com.sacatucuadro.saca_tu_cuadro_backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UnirseEquipoRequest(
        @NotBlank String codigoInvitacion,
        @NotNull Long usuarioId
) {}