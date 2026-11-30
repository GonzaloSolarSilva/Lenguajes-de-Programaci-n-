package com.saborcriollo.pedidos.dto;

import java.math.BigDecimal;

import com.saborcriollo.pedidos.model.Producto;
import com.saborcriollo.pedidos.model.enums.Estacion;

public record ProductoResponse(
        Long idProducto,
        String nombre,
        String descripcion,
        BigDecimal precio,
        Estacion estacion,
        Long idCategoria,
        String categoria,
        boolean disponible
) {
    public static ProductoResponse from(Producto p) {
        Long idCat = p.getCategoria() != null ? p.getCategoria().getIdCategoria() : null;
        String nomCat = p.getCategoria() != null ? p.getCategoria().getNombre() : null;
        return new ProductoResponse(
                p.getIdProducto(),
                p.getNombre(),
                p.getDescripcion(),
                p.getPrecio(),
                p.getEstacion(),
                idCat,
                nomCat,
                p.isDisponible()
        );
    }
}
