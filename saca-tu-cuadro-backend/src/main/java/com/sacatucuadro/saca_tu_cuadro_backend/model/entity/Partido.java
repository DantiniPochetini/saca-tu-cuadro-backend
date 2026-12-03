package com.sacatucuadro.saca_tu_cuadro_backend.model.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "partidos")
public class Partido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "reto_id", nullable = false, unique = true)
    private Reto reto;

    @Column(name = "goles_retador", nullable = false)
    private Integer golesRetador = 0;

    @Column(name = "goles_retado", nullable = false)
    private Integer golesRetado = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reportado_por_id")
    private Usuario reportadoPor;

    @Column(name = "confirmado_por_retador", nullable = false)
    private Boolean confirmadoPorRetador = false;

    @Column(name = "confirmado_por_retado", nullable = false)
    private Boolean confirmadoPorRetado = false;

    @Column(name = "variacion_retador", nullable = false)
    private Integer variacionRetador = 0;

    @Column(name = "variacion_retado", nullable = false)
    private Integer variacionRetado = 0;

    @Column(nullable = false)
    private Boolean finalizado = false;

    @Column(name = "actualizado_en", nullable = false)
    private LocalDateTime actualizadoEn;

    @PrePersist
    protected void onCreate() {
        this.actualizadoEn = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.actualizadoEn = LocalDateTime.now();
    }

    public Partido() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Reto getReto() { return reto; }
    public void setReto(Reto reto) { this.reto = reto; }

    public Integer getGolesRetador() { return golesRetador; }
    public void setGolesRetador(Integer golesRetador) { this.golesRetador = golesRetador; }

    public Integer getGolesRetado() { return golesRetado; }
    public void setGolesRetado(Integer golesRetado) { this.golesRetado = golesRetado; }

    public Usuario getReportadoPor() { return reportadoPor; }
    public void setReportadoPor(Usuario reportadoPor) { this.reportadoPor = reportadoPor; }

    public Boolean getConfirmadoPorRetador() { return confirmadoPorRetador; }
    public void setConfirmadoPorRetador(Boolean confirmadoPorRetador) { this.confirmadoPorRetador = confirmadoPorRetador; }

    public Boolean getConfirmadoPorRetado() { return confirmadoPorRetado; }
    public void setConfirmadoPorRetado(Boolean confirmadoPorRetado) { this.confirmadoPorRetado = confirmadoPorRetado; }

    public Integer getVariacionRetador() { return variacionRetador; }
    public void setVariacionRetador(Integer variacionRetador) { this.variacionRetador = variacionRetador; }

    public Integer getVariacionRetado() { return variacionRetado; }
    public void setVariacionRetado(Integer variacionRetado) { this.variacionRetado = variacionRetado; }

    public Boolean getFinalizado() { return finalizado; }
    public void setFinalizado(Boolean finalizado) { this.finalizado = finalizado; }

    public LocalDateTime getActualizadoEn() { return actualizadoEn; }
    public void setActualizadoEn(LocalDateTime actualizadoEn) { this.actualizadoEn = actualizadoEn; }
}