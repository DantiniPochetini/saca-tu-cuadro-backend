package com.sacatucuadro.saca_tu_cuadro_backend.repository;

import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Equipo;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.RangoEquipo;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EquipoRepository extends JpaRepository<Equipo, Long> {
    boolean existsByNombreIgnoreCase(String nombre);
    boolean existsByCodigoInvitacion(String codigoInvitacion);
    long countByCapitanId(Long capitanId);
    Optional<Equipo> findByCodigoInvitacion(String codigoInvitacion);
    List<Equipo> findByRangoOrderByPuntosDescVictoriasDesc(RangoEquipo rango);
    List<Equipo> findAllByOrderByPuntosDescVictoriasDesc();
}
