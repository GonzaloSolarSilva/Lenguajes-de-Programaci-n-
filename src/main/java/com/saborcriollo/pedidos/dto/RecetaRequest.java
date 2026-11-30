package com.saborcriollo.pedidos.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record RecetaRequest(
        @NotNull(message = "El ID del insumo es obligatorio")
        Long idInsumo,

        @NotNull(message = "La cantidad requerida es obligatoria")
        @Positive(message = "La cantidad requerida debe ser mayor que cero")
        BigDecimal cantidad
) {
}
