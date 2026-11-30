package com.saborcriollo.pedidos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.saborcriollo.pedidos.exception.ReglaNegocioException;
import com.saborcriollo.pedidos.model.enums.Estacion;
import com.saborcriollo.pedidos.model.enums.EstadoMesa;
import com.saborcriollo.pedidos.model.enums.EstadoPedido;
import com.saborcriollo.pedidos.model.enums.MetodoPago;
import com.saborcriollo.pedidos.model.enums.Turno;

/** Pruebas de las reglas de negocio del dominio (no requieren base de datos). */
class PedidoTest {

    private Mesa mesa;
    private Mesero mesero;
    private Cajero cajero;
    private Producto ceviche;
    private Producto causa;

    @BeforeEach
    void preparar() {
        mesa = new Mesa(1, 4);
        mesero = new Mesero("Carlos", "Quispe", "mesero1", "123456", Turno.MANANA);
        cajero = new Cajero("Ana", "Torres", "cajero1", "123456");
        Categoria entradas = new Categoria("Entradas");
        ceviche = new Producto("Ceviche clásico", "Pescado", new BigDecimal("28.00"), Estacion.ENTRADAS, entradas);
        causa = new Producto("Causa limeña", "Pollo", new BigDecimal("18.00"), Estacion.ENTRADAS, entradas);
    }

    @Test
    void registrarPedidoOcupaLaMesaYEmpiezaRecibido() {
        Pedido pedido = mesero.registrarPedido(mesa);
        assertEquals(EstadoMesa.OCUPADA, mesa.getEstado());
        assertEquals(EstadoPedido.RECIBIDO, pedido.getEstado());
        assertEquals(0, BigDecimal.ZERO.compareTo(pedido.getTotal()));
        assertEquals(Turno.MANANA, pedido.getTurno(), "El pedido debe adoptar el turno del mesero");
    }

    @Test
    void noSePuedeOcuparUnaMesaOcupada() {
        mesero.registrarPedido(mesa);
        assertThrows(ReglaNegocioException.class, () -> mesero.registrarPedido(mesa));
    }

    @Test
    void elTotalSumaLosSubtotalesDeLosDetalles() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(ceviche, 2, null));
        pedido.agregarDetalle(new DetallePedido(causa, 1, "sin ají"));
        assertEquals(0, new BigDecimal("74.00").compareTo(pedido.getTotal()));
        assertEquals(2, pedido.getDetalles().size());
    }

    @Test
    void noSePuedeEnviarACocinaUnPedidoSinProductos() {
        Pedido pedido = mesero.registrarPedido(mesa);
        assertThrows(ReglaNegocioException.class, () -> pedido.cambiarEstado(EstadoPedido.EN_PREPARACION));
    }

    @Test
    void noSePermiteSaltarEstados() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(ceviche, 1, null));
        assertThrows(ReglaNegocioException.class, () -> pedido.cambiarEstado(EstadoPedido.SERVIDO));
    }

    @Test
    void noSeAgreganProductosDespuesDeEnviarACocina() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(ceviche, 1, null));
        pedido.cambiarEstado(EstadoPedido.EN_PREPARACION);
        assertThrows(ReglaNegocioException.class,
                () -> pedido.agregarDetalle(new DetallePedido(causa, 1, null)));
    }

    @Test
    void noSeCobraUnPedidoQueNoFueServido() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(ceviche, 1, null));
        assertThrows(ReglaNegocioException.class, () -> cajero.cobrarPedido(pedido, MetodoPago.EFECTIVO));
    }

    @Test
    void cobrarUnPedidoServidoGeneraPagoYLiberaLaMesa() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(ceviche, 1, null));
        Cocinero cocinero = new Cocinero("Pedro", "Huamán", "cocinero1", "123456", Estacion.FONDOS);
        cocinero.actualizarEstado(pedido);   // EN_PREPARACION
        cocinero.actualizarEstado(pedido);   // LISTO
        pedido.cambiarEstado(EstadoPedido.SERVIDO);

        Pago pago = cajero.cobrarPedido(pedido, MetodoPago.YAPE_PLIN);

        assertEquals(EstadoPedido.PAGADO, pedido.getEstado());
        assertEquals(EstadoMesa.LIBRE, mesa.getEstado());
        assertEquals(0, new BigDecimal("28.00").compareTo(pago.getMonto()));
    }

    @Test
    void autenticarValidaLaContrasena() {
        assertTrue(mesero.autenticar("123456"));
        assertFalse(mesero.autenticar("otraClave"));
    }

    @Test
    void pedidoConstructorConParametrosNulosLanzaExcepcion() {
        assertThrows(ReglaNegocioException.class, () -> new Pedido(null, mesero, Turno.MANANA));
        assertThrows(ReglaNegocioException.class, () -> new Pedido(mesa, null, Turno.MANANA));
        assertThrows(ReglaNegocioException.class, () -> new Pedido(mesa, mesero, null));
    }

    @Test
    void agregarDetalleNuloLanzaExcepcion() {
        Pedido pedido = mesero.registrarPedido(mesa);
        assertThrows(ReglaNegocioException.class, () -> pedido.agregarDetalle(null));
    }

    @Test
    void cambiarEstadoANuloLanzaExcepcion() {
        Pedido pedido = mesero.registrarPedido(mesa);
        assertThrows(ReglaNegocioException.class, () -> pedido.cambiarEstado(null));
    }

    @Test
    void cancelarPedidoDesdeRecibido() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.cambiarEstado(EstadoPedido.CANCELADO);
        assertEquals(EstadoPedido.CANCELADO, pedido.getEstado());
    }

    @Test
    void cancelarPedidoDesdeEnPreparacion() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(ceviche, 1, null));
        pedido.cambiarEstado(EstadoPedido.EN_PREPARACION);
        pedido.cambiarEstado(EstadoPedido.CANCELADO);
        assertEquals(EstadoPedido.CANCELADO, pedido.getEstado());
    }

    @Test
    void cancelarPedidoDesdeListo() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(ceviche, 1, null));
        pedido.cambiarEstado(EstadoPedido.EN_PREPARACION);
        pedido.cambiarEstado(EstadoPedido.LISTO);
        pedido.cambiarEstado(EstadoPedido.CANCELADO);
        assertEquals(EstadoPedido.CANCELADO, pedido.getEstado());
    }

    @Test
    void noSePuedeCancelarPedidoServidoOPagado() {
        Pedido pedido = mesero.registrarPedido(mesa);
        pedido.agregarDetalle(new DetallePedido(ceviche, 1, null));
        pedido.cambiarEstado(EstadoPedido.EN_PREPARACION);
        pedido.cambiarEstado(EstadoPedido.LISTO);
        pedido.cambiarEstado(EstadoPedido.SERVIDO);

        assertThrows(ReglaNegocioException.class, () -> pedido.cambiarEstado(EstadoPedido.CANCELADO));

        cajero.cobrarPedido(pedido, MetodoPago.EFECTIVO);
        assertThrows(ReglaNegocioException.class, () -> pedido.cambiarEstado(EstadoPedido.CANCELADO));
    }

    @Test
    void detallePedidoConParametrosInvalidosLanzaExcepcion() {
        assertThrows(ReglaNegocioException.class, () -> new DetallePedido(null, 1, null));
        assertThrows(ReglaNegocioException.class, () -> new DetallePedido(ceviche, 0, null));
        assertThrows(ReglaNegocioException.class, () -> new DetallePedido(ceviche, -2, null));
    }

    @Test
    void asociarClienteAlPedido() {
        Pedido pedido = mesero.registrarPedido(mesa);
        Cliente cliente = new Cliente("Juan Perez", "12345678", "999888777");
        pedido.setCliente(cliente);

        assertNotNull(pedido.getCliente());
        assertEquals("Juan Perez", pedido.getCliente().getNombres());
        assertEquals("12345678", pedido.getCliente().getDocumento());
    }
}
