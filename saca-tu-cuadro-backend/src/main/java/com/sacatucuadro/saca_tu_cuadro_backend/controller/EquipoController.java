package com.sacatucuadro.saca_tu_cuadro_backend.controller;

import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.CrearEquipoRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.UnirseEquipoRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.response.EquipoResponse;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.response.MiembroEquipoResponse;
import com.sacatucuadro.saca_tu_cuadro_backend.service.EquipoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/equipos")
public class EquipoController {

    private final EquipoService equipoService;

    public EquipoController(EquipoService equipoService) {
        this.equipoService = equipoService;
    }

    @PostMapping
    public ResponseEntity<EquipoResponse> crear(@Valid @RequestBody CrearEquipoRequest request) {
        EquipoResponse response = EquipoResponse.fromEntity(equipoService.crearEquipo(request));
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/unirse")
    public ResponseEntity<MiembroEquipoResponse> unirse(@Valid @RequestBody UnirseEquipoRequest request) {
        MiembroEquipoResponse response = MiembroEquipoResponse.fromEntity(equipoService.unirsePorCodigo(request));
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<EquipoResponse>> listarTodos() {
        List<EquipoResponse> equipos = equipoService.listarTodos()
                .stream()
                .map(EquipoResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(equipos);
    }

    @GetMapping("/{equipoId}/miembros")
    public ResponseEntity<List<MiembroEquipoResponse>> listarPlantilla(@PathVariable Long equipoId) {
        List<MiembroEquipoResponse> plantilla = equipoService.listarPlantilla(equipoId)
                .stream()
                .map(MiembroEquipoResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(plantilla);
    }
}
