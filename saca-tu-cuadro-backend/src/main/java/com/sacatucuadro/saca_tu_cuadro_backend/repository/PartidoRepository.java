package com.sacatucuadro.saca_tu_cuadro_backend.repository;

import com.sacatucuadro.saca_tu_cuadro_backend.model.entity.Partido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PartidoRepository extends JpaRepository<Partido, Long> {
    Optional<Partido> findByRetoId(Long retoId);
}
