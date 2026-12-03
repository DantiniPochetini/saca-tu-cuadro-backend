package com.sacatucuadro.saca_tu_cuadro_backend.model.entity;

import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.EstadoMiembro;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.RolEquipo;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "miembros_equipo",
        uniqueConstraints = {
                @UniqueConstraint(name = "uq_miembro_equipo", columnNames = {"equipo_id", "usuario_id"})
        }
)
public class MiembroEquipo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipo_id", nullable = false)
    private Equipo equipo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, length = 20, columnDefinition = "rol_equipo")
    private RolEquipo rol = RolEquipo.JUGADOR;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, length = 20, columnDefinition = "estado_miembro")
    private EstadoMiembro estado = EstadoMiembro.ACTIVO;

    @Column(name = "unido_en", nullable = false, updatable = false)
    private LocalDateTime unidoEn;

    @PrePersist
    protected void onCreate() {
        this.unidoEn = LocalDateTime.now();
    }

    public MiembroEquipo() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Equipo getEquipo() { return equipo; }
    public void setEquipo(Equipo equipo) { this.equipo = equipo; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public RolEquipo getRol() { return rol; }
    public void setRol(RolEquipo rol) { this.rol = rol; }

    public EstadoMiembro getEstado() { return estado; }
    public void setEstado(EstadoMiembro estado) { this.estado = estado; }

    public LocalDateTime getUnidoEn() { return unidoEn; }
    public void setUnidoEn(LocalDateTime unidoEn) { this.unidoEn = unidoEn; }
}
