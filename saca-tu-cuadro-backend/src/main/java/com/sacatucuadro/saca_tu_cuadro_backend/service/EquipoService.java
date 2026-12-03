package com.sacatucuadro.saca_tu_cuadro_backend.service;

import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.CrearEquipoRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.UnirseEquipoRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.exception.BusinessException;
import com.sacatucuadro.saca_tu_cuadro_backend.exception.ResourceNotFoundException;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Equipo;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.MiembroEquipo;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Usuario;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.EstadoMiembro;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.RolEquipo;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.EquipoRepository;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.MiembroEquipoRepository;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class EquipoService {

    private static final int MAX_EQUIPOS_POR_CAPITAN = 3;

    private final EquipoRepository equipoRepository;
    private final UsuarioRepository usuarioRepository;
    private final MiembroEquipoRepository miembroEquipoRepository;

    public EquipoService(EquipoRepository equipoRepository,
                         UsuarioRepository usuarioRepository,
                         MiembroEquipoRepository miembroEquipoRepository) {
        this.equipoRepository = equipoRepository;
        this.usuarioRepository = usuarioRepository;
        this.miembroEquipoRepository = miembroEquipoRepository;
    }

    @Transactional
    public Equipo crearEquipo(CrearEquipoRequest req) {
        if (equipoRepository.existsByNombreIgnoreCase(req.nombre().trim())) {
            throw new BusinessException("Ya existe un cuadro con ese nombre");
        }

        if (equipoRepository.countByCapitanId(req.capitanId()) >= MAX_EQUIPOS_POR_CAPITAN) {
            throw new BusinessException("Un jugador solo puede crear hasta " + MAX_EQUIPOS_POR_CAPITAN + " equipos");
        }

        Usuario capitan = usuarioRepository.findById(req.capitanId())
                .orElseThrow(() -> new ResourceNotFoundException("Capitán no encontrado"));

        Equipo equipo = new Equipo();
        equipo.setNombre(req.nombre().trim());
        equipo.setEscudoUrl(req.escudoUrl());
        equipo.setCapitan(capitan);
        equipo.setZonaHabitual(req.zonaHabitual());
        equipo.setCodigoInvitacion(generarCodigoUnico());

        Equipo guardado = equipoRepository.save(equipo);

        MiembroEquipo miembroCapitan = new MiembroEquipo();
        miembroCapitan.setEquipo(guardado);
        miembroCapitan.setUsuario(capitan);
        miembroCapitan.setRol(RolEquipo.CAPITAN);
        miembroCapitan.setEstado(EstadoMiembro.ACTIVO);
        miembroEquipoRepository.save(miembroCapitan);

        return guardado;
    }

    @Transactional
    public MiembroEquipo unirsePorCodigo(UnirseEquipoRequest req) {
        Equipo equipo = equipoRepository.findByCodigoInvitacion(req.codigoInvitacion().trim().toUpperCase())
                .orElseThrow(() -> new ResourceNotFoundException("Código de invitación inválido"));

        Usuario usuario = usuarioRepository.findById(req.usuarioId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        if (miembroEquipoRepository.existsByEquipoIdAndUsuarioId(equipo.getId(), usuario.getId())) {
            throw new BusinessException("El jugador ya pertenece a este equipo");
        }

        MiembroEquipo miembro = new MiembroEquipo();
        miembro.setEquipo(equipo);
        miembro.setUsuario(usuario);
        miembro.setRol(RolEquipo.JUGADOR);
        miembro.setEstado(EstadoMiembro.ACTIVO);
        return miembroEquipoRepository.save(miembro);
    }

    public List<Equipo> listarTodos() {
        return equipoRepository.findAllByOrderByPuntosDescVictoriasDesc();
    }

    public List<MiembroEquipo> listarPlantilla(Long equipoId) {
        return miembroEquipoRepository.findByEquipoId(equipoId);
    }

    private String generarCodigoUnico() {
        String codigo;
        do {
            codigo = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        } while (equipoRepository.existsByCodigoInvitacion(codigo));
        return codigo;
    }
}
