package com.saborcriollo.pedidos.dto;

import java.math.BigDecimal;

import com.saborcriollo.pedidos.model.RecetaItem;

public record RecetaResponse(
        Long idProducto,
        String nombreProducto,
        Long idInsumo,
        String nombreInsumo,
        String unidadMedida,
        BigDecimal cantidad
) {
    public static RecetaResponse from(RecetaItem item) {
        return new RecetaResponse(
                item.getProducto().getIdProducto(),
                item.getProducto().getNombre(),
                item.getInsumo().getIdInsumo(),
                item.getInsumo().getNombre(),
                item.getInsumo().getUnidadMedida(),
                item.getCantidad()
        );
    }
}
