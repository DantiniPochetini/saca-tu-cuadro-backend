package com.sacatucuadro.saca_tu_cuadro_backend.dto.request;

import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.PosicionPreferida;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RegistroUsuarioRequest(
        @NotBlank String nombre,
        @NotBlank String apodo,
        @NotBlank @Email String email,
        @NotBlank String password,
        @NotNull PosicionPreferida posicionPreferida,
        @NotBlank String distrito,
        String telefono
) {}