package com.sacatucuadro.saca_tu_cuadro_backend.service;

import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.CrearRetoRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.response.RetoResponse;
import com.sacatucuadro.saca_tu_cuadro_backend.exception.BusinessException;
import com.sacatucuadro.saca_tu_cuadro_backend.exception.ResourceNotFoundException;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Equipo;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Partido;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Reto;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.EstadoReto;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.EquipoRepository;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.PartidoRepository;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.RetoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RetoService {

    private final RetoRepository retoRepository;
    private final EquipoRepository equipoRepository;
    private final PartidoRepository partidoRepository;

    public RetoService(RetoRepository retoRepository,
                       EquipoRepository equipoRepository,
                       PartidoRepository partidoRepository) {
        this.retoRepository = retoRepository;
        this.equipoRepository = equipoRepository;
        this.partidoRepository = partidoRepository;
    }

    @Transactional
    public Reto crearReto(CrearRetoRequest req) {
        if (req.equipoRetadorId().equals(req.equipoRetadoId())) {
            throw new BusinessException("Un equipo no puede retarse a sí mismo");
        }

        Equipo retador = equipoRepository.findById(req.equipoRetadorId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipo retador no encontrado"));
        Equipo retado = equipoRepository.findById(req.equipoRetadoId())
                .orElseThrow(() -> new ResourceNotFoundException("Equipo rival no encontrado"));

        Reto reto = new Reto();
        reto.setEquipoRetador(retador);
        reto.setEquipoRetado(retado);
        reto.setFechaPartido(req.fechaPartido());
        reto.setCancha(req.cancha());
        reto.setApuesta(req.apuesta());
        reto.setMensaje(req.mensaje());
        reto.setEstado(EstadoReto.PENDIENTE);
        return retoRepository.save(reto);
    }

    @Transactional
    public Reto aceptarReto(Long retoId, Long capitanId) {
        Reto reto = retoRepository.findById(retoId)
                .orElseThrow(() -> new ResourceNotFoundException("Reto no encontrado"));

        if (!reto.getEquipoRetado().getCapitan().getId().equals(capitanId)) {
            throw new BusinessException("Solo el capitán del equipo retado puede aceptar el reto");
        }
        if (reto.getEstado() != EstadoReto.PENDIENTE) {
            throw new BusinessException("El reto ya no está pendiente");
        }

        reto.setEstado(EstadoReto.ACEPTADO);
        Reto actualizado = retoRepository.save(reto);

        Partido partido = new Partido();
        partido.setReto(actualizado);
        partidoRepository.save(partido);

        return actualizado;
    }

    @Transactional
    public Reto rechazarReto(Long retoId, Long capitanId) {
        Reto reto = retoRepository.findById(retoId)
                .orElseThrow(() -> new ResourceNotFoundException("Reto no encontrado"));

        if (!reto.getEquipoRetado().getCapitan().getId().equals(capitanId)) {
            throw new BusinessException("Solo el capitán del equipo retado puede rechazar el reto");
        }
        if (reto.getEstado() != EstadoReto.PENDIENTE) {
            throw new BusinessException("El reto ya no está pendiente");
        }

        reto.setEstado(EstadoReto.RECHAZADO);
        return retoRepository.save(reto);
    }

    @Transactional(readOnly = true)
    public List<RetoResponse> listarRetosPorEquipo(Long equipoId) {
        return retoRepository.findByEquipoRetadorIdOrEquipoRetadoIdOrderByCreadoEnDesc(equipoId, equipoId)
                .stream()
                .map(reto -> RetoResponse.fromEntity(
                        reto,
                        partidoRepository.findByRetoId(reto.getId()).orElse(null)))
                .toList();
    }
}