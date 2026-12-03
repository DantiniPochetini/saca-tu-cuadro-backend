package com.sacatucuadro.saca_tu_cuadro_backend.model.enums;

public enum RangoEquipo {
    BRONCE,
    PLATA,
    ORO,
    DIAMANTE;

    public static RangoEquipo desdePuntos(int puntos) {
        if (puntos >= 1900) {
            return DIAMANTE;
        } else if (puntos >= 1500) {
            return ORO;
        } else if (puntos >= 1200) {
            return PLATA;
        }
        return BRONCE;
    }
}
