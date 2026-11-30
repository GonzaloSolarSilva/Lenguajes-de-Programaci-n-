package com.saborcriollo.pedidos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.saborcriollo.pedidos.exception.ReglaNegocioException;
import com.saborcriollo.pedidos.model.enums.Estacion;
import com.saborcriollo.pedidos.model.enums.EstadoMesa;
import com.saborcriollo.pedidos.model.enums.EstadoPedido;
import com.saborcriollo.pedidos.model.enums.MetodoPago;
import com.saborcriollo.pedidos.model.enums.Turno;

/**
 * Pruebas unitarias para Cajero, cobro de pedidos y liberación de mesas.
 */
class CajeroTest {

    private Cajero cajero;
    private Mesero mesero;
    private Mesa mesa;
    private Producto producto;

    @BeforeEach
    void setup() {
        cajero = new Cajero("Ana", "Torres", "cajero1", "123456");
        mesero = new Mesero("Carlos", "Quispe", "mesero1", "123456", Turno.MANANA);
        mesa = new Mesa(1, 4);
        Categoria entradas = new Categoria("Entradas");
        producto = new Producto("Ceviche clásico", "Fresco", new BigDecimal("28.00"), Estacion.ENTRADAS, entradas);
    }

    @Test
    void cobrarPedidoExitosoCambiaEstadoLiberaMesaYGeneraPago() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(producto, 2, "sin picante"));

        // Ciclo de cocina
        Cocinero cocinero = new Cocinero("Pedro", "Huaman", "cocinero1", "123456", Estacion.ENTRADAS);
        cocinero.actualizarEstado(pedido); // EN_PREPARACION
        cocinero.actualizarEstado(pedido); // LISTO
        pedido.cambiarEstado(EstadoPedido.SERVIDO);

        assertEquals(EstadoMesa.OCUPADA, mesa.getEstado());
        assertEquals(EstadoPedido.SERVIDO, pedido.getEstado());

        Pago pago = cajero.cobrarPedido(pedido, MetodoPago.EFECTIVO);

        assertNotNull(pago);
        assertEquals(EstadoPedido.PAGADO, pedido.getEstado());
        assertEquals(EstadoMesa.LIBRE, mesa.getEstado(), "La mesa debe quedar liberada tras el pago");
        assertEquals(new BigDecimal("56.00"), pago.getMonto());
        assertEquals(cajero, pago.getCajero());
        assertEquals(MetodoPago.EFECTIVO, pago.getMetodoPago());
    }

    @Test
    void cobrarPedidoNuloLanzaExcepcion() {
        assertThrows(ReglaNegocioException.class, () -> cajero.cobrarPedido(null, MetodoPago.EFECTIVO));
    }

    @Test
    void cobrarPedidoNoServidoLanzaExcepcion() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(producto, 1, null));

        // En estado RECIBIDO
        assertThrows(ReglaNegocioException.class, () -> cajero.cobrarPedido(pedido, MetodoPago.EFECTIVO));

        pedido.cambiarEstado(EstadoPedido.EN_PREPARACION);
        assertThrows(ReglaNegocioException.class, () -> cajero.cobrarPedido(pedido, MetodoPago.EFECTIVO));

        pedido.cambiarEstado(EstadoPedido.LISTO);
        assertThrows(ReglaNegocioException.class, () -> cajero.cobrarPedido(pedido, MetodoPago.EFECTIVO));
    }

    @Test
    void cobrarPedidoYaPagadoLanzaExcepcion() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(producto, 1, null));
        pedido.cambiarEstado(EstadoPedido.EN_PREPARACION);
        pedido.cambiarEstado(EstadoPedido.LISTO);
        pedido.cambiarEstado(EstadoPedido.SERVIDO);

        cajero.cobrarPedido(pedido, MetodoPago.TARJETA);

        // Intento de cobrar por segunda vez
        assertThrows(ReglaNegocioException.class, () -> cajero.cobrarPedido(pedido, MetodoPago.TARJETA));
    }

    @Test
    void pagoConMontoInvalidoLanzaExcepcion() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(producto, 1, null));
        pedido.cambiarEstado(EstadoPedido.EN_PREPARACION);
        pedido.cambiarEstado(EstadoPedido.LISTO);
        pedido.cambiarEstado(EstadoPedido.SERVIDO);

        assertThrows(ReglaNegocioException.class,
                () -> new Pago(pedido, cajero, MetodoPago.EFECTIVO, BigDecimal.ZERO));
        assertThrows(ReglaNegocioException.class,
                () -> new Pago(pedido, cajero, MetodoPago.EFECTIVO, new BigDecimal("-10.00")));
        assertThrows(ReglaNegocioException.class,
                () -> new Pago(pedido, cajero, MetodoPago.EFECTIVO, null));
    }

    @Test
    void cajeroRolRetornaCajero() {
        assertEquals("CAJERO", cajero.getRol());
        assertEquals("Ana Torres", cajero.getNombreCompleto());
    }
}
