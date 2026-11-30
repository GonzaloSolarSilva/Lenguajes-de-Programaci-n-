package com.saborcriollo.pedidos.dto;

import com.saborcriollo.pedidos.model.Categoria;

public record CategoriaResponse(Long idCategoria, String nombre) {
    public static CategoriaResponse from(Categoria c) {
        return new CategoriaResponse(c.getIdCategoria(), c.getNombre());
    }
}
