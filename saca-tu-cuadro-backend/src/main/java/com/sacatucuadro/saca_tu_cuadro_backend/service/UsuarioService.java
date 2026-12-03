package com.sacatucuadro.saca_tu_cuadro_backend.service;

import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.ActualizarUsuarioRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.LoginRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.RegistroUsuarioRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.exception.BusinessException;
import com.sacatucuadro.saca_tu_cuadro_backend.exception.ResourceNotFoundException;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Usuario;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Usuario registrar(RegistroUsuarioRequest req) {
        if (usuarioRepository.existsByEmail(req.email())) {
            throw new BusinessException("El correo ya está registrado");
        }
        Usuario usuario = new Usuario();
        usuario.setNombre(req.nombre());
        usuario.setApodo(req.apodo());
        usuario.setEmail(req.email());
        usuario.setPasswordHash(passwordEncoder.encode(req.password()));
        usuario.setPosicionPreferida(req.posicionPreferida());
        usuario.setDistrito(req.distrito());
        usuario.setTelefono(req.telefono());
        return usuarioRepository.save(usuario);
    }

    public Usuario login(LoginRequest req) {
        Usuario usuario = usuarioRepository.findByEmail(req.email())
                .orElseThrow(() -> new BusinessException("Credenciales inválidas"));
        if (!passwordEncoder.matches(req.password(), usuario.getPasswordHash())) {
            throw new BusinessException("Credenciales inválidas");
        }
        return usuario;
    }

    public Usuario actualizar(Long id, ActualizarUsuarioRequest req) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if (!usuario.getEmail().equalsIgnoreCase(req.email())
                && usuarioRepository.existsByEmail(req.email())) {
            throw new BusinessException("El correo ya está registrado");
        }

        usuario.setNombre(req.nombre());
        usuario.setApodo(req.apodo());
        usuario.setEmail(req.email());
        usuario.setPosicionPreferida(req.posicionPreferida());
        usuario.setDistrito(req.distrito());
        usuario.setTelefono(req.telefono());

        if (StringUtils.hasText(req.password())) {
            usuario.setPasswordHash(passwordEncoder.encode(req.password()));
        }

        return usuarioRepository.save(usuario);
    }
}