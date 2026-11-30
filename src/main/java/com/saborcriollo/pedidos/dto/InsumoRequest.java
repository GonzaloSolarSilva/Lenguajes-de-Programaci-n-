package com.saborcriollo.pedidos.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

public record InsumoRequest(
        @NotBlank(message = "El nombre del insumo es obligatorio")
        @Size(max = 100, message = "El nombre no puede exceder 100 caracteres")
        String nombre,

        @NotBlank(message = "La unidad de medida es obligatoria")
        @Size(max = 20, message = "La unidad de medida no puede exceder 20 caracteres")
        String unidadMedida,

        @NotNull(message = "El stock inicial es obligatorio")
        @PositiveOrZero(message = "El stock inicial no puede ser negativo")
        BigDecimal stockActual,

        @NotNull(message = "El stock mínimo es obligatorio")
        @PositiveOrZero(message = "El stock mínimo no puede ser negativo")
        BigDecimal stockMinimo
) {
}
