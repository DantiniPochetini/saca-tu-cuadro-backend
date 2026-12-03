package com.sacatucuadro.saca_tu_cuadro_backend.repository;

import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.MiembroEquipo;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.EstadoMiembro;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MiembroEquipoRepository extends JpaRepository<MiembroEquipo, Long> {
    long countByEquipoIdAndEstado(Long equipoId, EstadoMiembro estado);
    boolean existsByEquipoIdAndUsuarioId(Long equipoId, Long usuarioId);
    Optional<MiembroEquipo> findByEquipoIdAndUsuarioId(Long equipoId, Long usuarioId);
    List<MiembroEquipo> findByEquipoId(Long equipoId);
}
