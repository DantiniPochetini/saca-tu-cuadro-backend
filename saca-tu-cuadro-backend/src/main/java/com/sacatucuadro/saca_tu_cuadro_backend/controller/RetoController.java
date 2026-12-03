package com.sacatucuadro.saca_tu_cuadro_backend.controller;

import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.CrearRetoRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.response.RetoResponse;
import com.sacatucuadro.saca_tu_cuadro_backend.service.RetoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/retos")
public class RetoController {

    private final RetoService retoService;

    public RetoController(RetoService retoService) {
        this.retoService = retoService;
    }

    @PostMapping
    public ResponseEntity<RetoResponse> crear(@Valid @RequestBody CrearRetoRequest request) {
        RetoResponse response = RetoResponse.fromEntity(retoService.crearReto(request));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/{retoId}/aceptar")
    public ResponseEntity<RetoResponse> aceptar(@PathVariable Long retoId, @RequestParam Long capitanId) {
        RetoResponse response = RetoResponse.fromEntity(retoService.aceptarReto(retoId, capitanId));
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{retoId}/rechazar")
    public ResponseEntity<RetoResponse> rechazar(@PathVariable Long retoId, @RequestParam Long capitanId) {
        RetoResponse response = RetoResponse.fromEntity(retoService.rechazarReto(retoId, capitanId));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/equipo/{equipoId}")
    public ResponseEntity<List<RetoResponse>> listarPorEquipo(@PathVariable Long equipoId) {
        return ResponseEntity.ok(retoService.listarRetosPorEquipo(equipoId));
    }
}
