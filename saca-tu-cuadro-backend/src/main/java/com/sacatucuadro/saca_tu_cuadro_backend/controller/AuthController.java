package com.sacatucuadro.saca_tu_cuadro_backend.controller;

import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.ActualizarUsuarioRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.LoginRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.RegistroUsuarioRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Usuario;
import com.sacatucuadro.saca_tu_cuadro_backend.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UsuarioService usuarioService;

    public AuthController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("/register")
    public ResponseEntity<Usuario> registrar(@Valid @RequestBody RegistroUsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioService.registrar(request));
    }

    @PostMapping("/login")
    public ResponseEntity<Usuario> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(usuarioService.login(request));
    }

    @PutMapping("/usuarios/{id}")
    public ResponseEntity<Usuario> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody ActualizarUsuarioRequest request) {
        return ResponseEntity.ok(usuarioService.actualizar(id, request));
    }
}
