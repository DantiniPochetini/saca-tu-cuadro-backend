package com.sacatucuadro.saca_tu_cuadro_backend.service;

import com.sacatucuadro.saca_tu_cuadro_backend.dto.request.ReportarMarcadorRequest;
import com.sacatucuadro.saca_tu_cuadro_backend.dto.response.RankingEquipoResponse;
import com.sacatucuadro.saca_tu_cuadro_backend.exception.BusinessException;
import com.sacatucuadro.saca_tu_cuadro_backend.exception.ResourceNotFoundException;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Equipo;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Partido;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Reto;
import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Usuario;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.EstadoReto;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.RangoEquipo;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.EquipoRepository;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.PartidoRepository;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.RetoRepository;
import com.sacatucuadro.saca_tu_cuadro_backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class PartidoRankingService {

    private final PartidoRepository partidoRepository;
    private final RetoRepository retoRepository;
    private final EquipoRepository equipoRepository;
    private final UsuarioRepository usuarioRepository;

    public PartidoRankingService(PartidoRepository partidoRepository,
                                 RetoRepository retoRepository,
                                 EquipoRepository equipoRepository,
                                 UsuarioRepository usuarioRepository) {
        this.partidoRepository = partidoRepository;
        this.retoRepository = retoRepository;
        this.equipoRepository = equipoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public Partido reportarOConfirmarMarcador(Long retoId, ReportarMarcadorRequest req) {
        Reto reto = retoRepository.findById(retoId)
                .orElseThrow(() -> new ResourceNotFoundException("Reto no encontrado"));

        if (reto.getEstado() != EstadoReto.ACEPTADO) {
            throw new BusinessException("Solo se pueden reportar partidos aceptados");
        }

        Partido partido = partidoRepository.findByRetoId(retoId)
                .orElseThrow(() -> new ResourceNotFoundException("Registro de partido no encontrado"));

        if (Boolean.TRUE.equals(partido.getFinalizado())) {
            throw new BusinessException("Este partido ya fue cerrado y contabilizado");
        }

        Usuario reportante = usuarioRepository.findById(req.usuarioId())
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        Long capitanRetadorId = reto.getEquipoRetador().getCapitan().getId();
        Long capitanRetadoId = reto.getEquipoRetado().getCapitan().getId();

        boolean esRetador = capitanRetadorId.equals(reportante.getId());
        boolean esRetado = capitanRetadoId.equals(reportante.getId());

        if (!esRetador && !esRetado) {
            throw new BusinessException("Solo los capitanes de ambos cuadros pueden reportar o confirmar el marcador");
        }

        if (!partido.getConfirmadoPorRetador() && !partido.getConfirmadoPorRetado()) {
            partido.setGolesRetador(req.golesRetador());
            partido.setGolesRetado(req.golesRetado());
            partido.setReportadoPor(reportante);
            if (esRetador) {
                partido.setConfirmadoPorRetador(true);
            } else {
                partido.setConfirmadoPorRetado(true);
            }
            return partidoRepository.save(partido);
        }

        if (!partido.getGolesRetador().equals(req.golesRetador()) || !partido.getGolesRetado().equals(req.golesRetado())) {
            throw new BusinessException("El marcador no coincide con el reportado por el capitán rival ("
                    + partido.getGolesRetador() + " - " + partido.getGolesRetado() + ")");
        }

        if (esRetador) {
            partido.setConfirmadoPorRetador(true);
        } else {
            partido.setConfirmadoPorRetado(true);
        }

        if (partido.getConfirmadoPorRetador() && partido.getConfirmadoPorRetado()) {
            aplicarResultadoYActualizarRanking(reto, partido);
        }

        return partidoRepository.save(partido);
    }

    private void aplicarResultadoYActualizarRanking(Reto reto, Partido partido) {
        Equipo retador = reto.getEquipoRetador();
        Equipo retado = reto.getEquipoRetado();

        int gRetador = partido.getGolesRetador();
        int gRetado = partido.getGolesRetado();

        int varRetador;
        int varRetado;

        if (gRetador > gRetado) {
            varRetador = retado.getRango().ordinal() > retador.getRango().ordinal() ? 35 : 25;
            varRetado = -15;
            retador.setVictorias(retador.getVictorias() + 1);
            retado.setDerrotas(retado.getDerrotas() + 1);
        } else if (gRetado > gRetador) {
            varRetado = retador.getRango().ordinal() > retado.getRango().ordinal() ? 35 : 25;
            varRetador = -15;
            retado.setVictorias(retado.getVictorias() + 1);
            retador.setDerrotas(retador.getDerrotas() + 1);
        } else {
            int rangoRetador = retador.getRango().ordinal();
            int rangoRetado = retado.getRango().ordinal();
            if (rangoRetador == rangoRetado) {
                varRetador = 5;
                varRetado = 5;
            } else if (rangoRetador > rangoRetado) {
                varRetador = 5;
                varRetado = 10;
            } else {
                varRetador = 10;
                varRetado = 5;
            }
            retador.setEmpates(retador.getEmpates() + 1);
            retado.setEmpates(retado.getEmpates() + 1);
        }

        retador.setPartidosJugados(retador.getPartidosJugados() + 1);
        retado.setPartidosJugados(retado.getPartidosJugados() + 1);

        int nuevosPuntosRetador = Math.max(0, retador.getPuntos() + varRetador);
        int nuevosPuntosRetado = Math.max(0, retado.getPuntos() + varRetado);

        retador.setPuntos(nuevosPuntosRetador);
        retador.setRango(RangoEquipo.desdePuntos(nuevosPuntosRetador));

        retado.setPuntos(nuevosPuntosRetado);
        retado.setRango(RangoEquipo.desdePuntos(nuevosPuntosRetado));

        equipoRepository.save(retador);
        equipoRepository.save(retado);

        partido.setVariacionRetador(varRetador);
        partido.setVariacionRetado(varRetado);
        partido.setFinalizado(true);

        reto.setEstado(EstadoReto.FINALIZADO);
        retoRepository.save(reto);
    }

    public List<RankingEquipoResponse> obtenerRanking(RangoEquipo rango) {
        List<Equipo> equipos = (rango != null)
                ? equipoRepository.findByRangoOrderByPuntosDescVictoriasDesc(rango)
                : equipoRepository.findAllByOrderByPuntosDescVictoriasDesc();

        List<RankingEquipoResponse> resultado = new ArrayList<>();
        for (int i = 0; i < equipos.size(); i++) {
            Equipo e = equipos.get(i);
            resultado.add(new RankingEquipoResponse(
                    i + 1,
                    e.getId(),
                    e.getNombre(),
                    e.getEscudoUrl(),
                    e.getRango(),
                    e.getPuntos(),
                    e.getPartidosJugados(),
                    e.getVictorias(),
                    e.getEmpates(),
                    e.getDerrotas(),
                    e.getZonaHabitual(),
                    e.getCapitan().getApodo()
            ));
        }
        return resultado;
    }
}
