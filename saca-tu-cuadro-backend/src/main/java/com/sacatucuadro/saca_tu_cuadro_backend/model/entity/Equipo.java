package com.sacatucuadro.saca_tu_cuadro_backend.model.entity;

import com.sacatucuadro.saca_tu_cuadro_backend.model.enums.RangoEquipo;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;

@Entity
@Table(name = "equipos")
public class Equipo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String nombre;

    @Column(name = "escudo_url", columnDefinition = "TEXT")
    private String escudoUrl;

    @Column(name = "codigo_invitacion", nullable = false, unique = true, length = 20)
    private String codigoInvitacion;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "capitan_id", nullable = false)
    private Usuario capitan;

    @Column(nullable = false)
    private Integer puntos = 1000;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, length = 20, columnDefinition = "rango_equipo")
    private RangoEquipo rango = RangoEquipo.BRONCE;

    @Column(name = "partidos_jugados", nullable = false)
    private Integer partidosJugados = 0;

    @Column(nullable = false)
    private Integer victorias = 0;

    @Column(nullable = false)
    private Integer empates = 0;

    @Column(nullable = false)
    private Integer derrotas = 0;

    @Column(name = "zona_habitual", nullable = false, length = 80)
    private String zonaHabitual;

    @Column(name = "creado_en", nullable = false, updatable = false)
    private LocalDateTime creadoEn;

    @PrePersist
    protected void onCreate() {
        this.creadoEn = LocalDateTime.now();
        if (this.puntos == null || this.puntos < 0) {
            this.puntos = 1000;
        }
        this.rango = RangoEquipo.desdePuntos(this.puntos);
    }

    @PreUpdate
    protected void onUpdate() {
        if (this.puntos == null || this.puntos < 0) {
            this.puntos = 0;
        }
        this.rango = RangoEquipo.desdePuntos(this.puntos);
    }

    public Equipo() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getEscudoUrl() { return escudoUrl; }
    public void setEscudoUrl(String escudoUrl) { this.escudoUrl = escudoUrl; }

    public String getCodigoInvitacion() { return codigoInvitacion; }
    public void setCodigoInvitacion(String codigoInvitacion) { this.codigoInvitacion = codigoInvitacion; }

    public Usuario getCapitan() { return capitan; }
    public void setCapitan(Usuario capitan) { this.capitan = capitan; }

    public Integer getPuntos() { return puntos; }
    public void setPuntos(Integer puntos) { this.puntos = puntos; }

    public RangoEquipo getRango() { return rango; }
    public void setRango(RangoEquipo rango) { this.rango = rango; }

    public Integer getPartidosJugados() { return partidosJugados; }
    public void setPartidosJugados(Integer partidosJugados) { this.partidosJugados = partidosJugados; }

    public Integer getVictorias() { return victorias; }
    public void setVictorias(Integer victorias) { this.victorias = victorias; }

    public Integer getEmpates() { return empates; }
    public void setEmpates(Integer empates) { this.empates = empates; }

    public Integer getDerrotas() { return derrotas; }
    public void setDerrotas(Integer derrotas) { this.derrotas = derrotas; }

    public String getZonaHabitual() { return zonaHabitual; }
    public void setZonaHabitual(String zonaHabitual) { this.zonaHabitual = zonaHabitual; }

    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime creadoEn) { this.creadoEn = creadoEn; }
}
