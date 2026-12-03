package com.sacatucuadro.saca_tu_cuadro_backend.repository;

import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Reto;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.EstadoReto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RetoRepository extends JpaRepository<Reto, Long> {
    List<Reto> findByEquipoRetadorIdOrEquipoRetadoIdOrderByCreadoEnDesc(Long retadorId, Long retadoId);
    List<Reto> findByEquipoRetadoIdAndEstadoOrderByFechaPartidoAsc(Long retadoId, EstadoReto estado);
}
