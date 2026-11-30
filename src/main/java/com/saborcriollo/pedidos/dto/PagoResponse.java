package com.saborcriollo.pedidos.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.saborcriollo.pedidos.model.Pago;
import com.saborcriollo.pedidos.model.enums.MetodoPago;

public record PagoResponse(
        Long idPago,
        Long idPedido,
        Long idCajero,
        String cajero,
        MetodoPago metodoPago,
        BigDecimal monto,
        LocalDateTime fechaHora
) {
    public static PagoResponse from(Pago p) {
        Long idCaj = p.getCajero() != null ? p.getCajero().getIdUsuario() : null;
        String nomCaj = p.getCajero() != null ? p.getCajero().getNombreCompleto() : null;
        return new PagoResponse(
                p.getIdPago(),
                p.getPedido().getIdPedido(),
                idCaj,
                nomCaj,
                p.getMetodoPago(),
                p.getMonto(),
                p.getFechaHora()
        );
    }
}
