package com.sacatucuadro.saca_tu_cuadro_backend.controller;

import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.ReportarMarcadorRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.response.PartidoResponse;
import com.sacatucuadro.saca_tu_cuadro_backend.service.PartidoRankingService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/partidos")
public class PartidoController {

    private final PartidoRankingService partidoRankingService;

    public PartidoController(PartidoRankingService partidoRankingService) {
        this.partidoRankingService = partidoRankingService;
    }

    @PostMapping("/{retoId}/marcador")
    public ResponseEntity<PartidoResponse> reportarOConfirmar(@PathVariable Long retoId,
                                                              @Valid @RequestBody ReportarMarcadorRequest request) {
        PartidoResponse response = PartidoResponse.fromEntity(
                partidoRankingService.reportarOConfirmarMarcador(retoId, request));
        return ResponseEntity.ok(response);
    }
}
