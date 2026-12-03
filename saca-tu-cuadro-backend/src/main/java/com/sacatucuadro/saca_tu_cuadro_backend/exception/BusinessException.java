package com.sacatucuadro.saca_tu_cuadro_backend.exception;

public class BusinessException extends RuntimeException {
    public BusinessException(String message) {
        super(message);
    }
}