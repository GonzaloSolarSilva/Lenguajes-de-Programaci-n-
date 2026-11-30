package com.saborcriollo.pedidos.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.saborcriollo.pedidos.dto.DashboardResponse;
import com.saborcriollo.pedidos.dto.VentaResumenDto;
import com.saborcriollo.pedidos.service.ReporteService;

/** API de reportes y métricas operacionales del restaurante. */
@RestController
@RequestMapping("/api/reportes")
public class ReporteController {

    private final ReporteService reporteService;

    public ReporteController(ReporteService reporteService) {
        this.reporteService = reporteService;
    }

    /** Consulta agregada de ventas por turno y producto entre dos fechas. */
    @GetMapping("/ventas")
    @PreAuthorize("hasRole('ADMINISTRADOR')")
    public List<VentaResumenDto> ventas(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta) {
        return reporteService.generarReporteVentas(desde, hasta);
    }

    /** Métricas en tiempo real para el panel de control del restaurante. */
    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMINISTRADOR', 'CAJERO')")
    public DashboardResponse dashboard() {
        return reporteService.obtenerDashboard();
    }
}
