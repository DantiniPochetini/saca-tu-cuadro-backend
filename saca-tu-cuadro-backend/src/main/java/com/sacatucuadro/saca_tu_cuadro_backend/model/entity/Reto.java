package com.sacatucuadro.saca_tu_cuadro_backend.model.entity;

import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.ApuestaCancha;
import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.EstadoReto;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;

@Entity
@Table(name = "retos")
public class Reto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipo_retador_id", nullable = false)
    private Equipo equipoRetador;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipo_retado_id", nullable = false)
    private Equipo equipoRetado;

    @Column(name = "fecha_partido", nullable = false)
    private LocalDateTime fechaPartido;

    @Column(nullable = false, length = 120)
    private String cancha;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, length = 30, columnDefinition = "apuesta_cancha")
    private ApuestaCancha apuesta = ApuestaCancha.CINCUENTA_CINCUENTA;

    @Column(columnDefinition = "TEXT")
    private String mensaje;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, length = 20, columnDefinition = "estado_reto")
    private EstadoReto estado = EstadoReto.PENDIENTE;

    @Column(name = "creado_en", nullable = false, updatable = false)
    private LocalDateTime creadoEn;

    @PrePersist
    protected void onCreate() {
        this.creadoEn = LocalDateTime.now();
    }

    public Reto() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Equipo getEquipoRetador() { return equipoRetador; }
    public void setEquipoRetador(Equipo equipoRetador) { this.equipoRetador = equipoRetador; }

    public Equipo getEquipoRetado() { return equipoRetado; }
    public void setEquipoRetado(Equipo equipoRetado) { this.equipoRetado = equipoRetado; }

    public LocalDateTime getFechaPartido() { return fechaPartido; }
    public void setFechaPartido(LocalDateTime fechaPartido) { this.fechaPartido = fechaPartido; }

    public String getCancha() { return cancha; }
    public void setCancha(String cancha) { this.cancha = cancha; }

    public ApuestaCancha getApuesta() { return apuesta; }
    public void setApuesta(ApuestaCancha apuesta) { this.apuesta = apuesta; }

    public String getMensaje() { return mensaje; }
    public void setMensaje(String mensaje) { this.mensaje = mensaje; }

    public EstadoReto getEstado() { return estado; }
    public void setEstado(EstadoReto estado) { this.estado = estado; }

    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime creadoEn) { this.creadoEn = creadoEn; }
}
