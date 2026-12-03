package com.sacatucuadro.saca_tu_cuadro_backend.controller;

import com.sacatucuadro.saca_tu_cuadro_backend.dto.response.RankingEquipoResponse;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.RangoEquipo;
import com.sacatucuadro.saca_tu_cuadro_backend.service.PartidoRankingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ranking")
public class RankingController {

    private final PartidoRankingService partidoRankingService;

    public RankingController(PartidoRankingService partidoRankingService) {
        this.partidoRankingService = partidoRankingService;
    }

    @GetMapping
    public ResponseEntity<List<RankingEquipoResponse>> obtenerRanking(
            @RequestParam(required = false) RangoEquipo rango) {
        return ResponseEntity.ok(partidoRankingService.obtenerRanking(rango));
    }
}
