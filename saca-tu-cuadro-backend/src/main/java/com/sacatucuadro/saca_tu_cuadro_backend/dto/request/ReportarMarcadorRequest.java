package com.sacatucuadro.saca_tu_cuadro_backend.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record ReportarMarcadorRequest(
        @NotNull Long usuarioId,
        @NotNull @Min(0) Integer golesRetador,
        @NotNull @Min(0) Integer golesRetado
) {}