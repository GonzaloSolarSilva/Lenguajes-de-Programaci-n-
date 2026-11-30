package com.saborcriollo.pedidos.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.saborcriollo.pedidos.dto.PagoResponse;
import com.saborcriollo.pedidos.model.enums.MetodoPago;
import com.saborcriollo.pedidos.service.PedidoService;

/** API para consulta y auditoría del historial de pagos y cierres de caja. */
@RestController
@RequestMapping("/api/pagos")
public class PagoController {

    private final PedidoService pedidoService;

    public PagoController(PedidoService pedidoService) {
        this.pedidoService = pedidoService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('CAJERO', 'ADMINISTRADOR')")
    public List<PagoResponse> listar(
            @RequestParam(required = false) Long idCajero,
            @RequestParam(required = false) MetodoPago metodoPago) {
        return pedidoService.listarPagos(idCajero, metodoPago);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CAJERO', 'ADMINISTRADOR')")
    public PagoResponse obtener(@PathVariable Long id) {
        return pedidoService.obtenerPago(id);
    }
}
