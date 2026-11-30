package com.saborcriollo.pedidos.dto;

import java.math.BigDecimal;

public record DashboardResponse(
        long mesasTotales,
        long mesasOcupadas,
        long mesasLibres,
        long pedidosActivos,
        long pedidosEnCocina,
        long pedidosListos,
        long ventasHoyCantidad,
        BigDecimal ventasHoyMonto,
        long insumosBajoMinimo
) {
}
