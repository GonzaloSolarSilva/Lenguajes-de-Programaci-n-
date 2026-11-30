package com.saborcriollo.pedidos.model;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

import com.saborcriollo.pedidos.model.enums.EstadoPedido;

/**
 * Pruebas unitarias de las transiciones válidas e inválidas de la máquina de estados EstadoPedido.
 */
class EstadoPedidoTest {

    @Test
    void transicionesValidasDesdeRecibido() {
        assertTrue(EstadoPedido.RECIBIDO.puedePasarA(EstadoPedido.EN_PREPARACION));
        assertTrue(EstadoPedido.RECIBIDO.puedePasarA(EstadoPedido.CANCELADO));
    }

    @Test
    void transicionesInvalidasDesdeRecibido() {
        assertFalse(EstadoPedido.RECIBIDO.puedePasarA(EstadoPedido.RECIBIDO));
        assertFalse(EstadoPedido.RECIBIDO.puedePasarA(EstadoPedido.LISTO));
        assertFalse(EstadoPedido.RECIBIDO.puedePasarA(EstadoPedido.SERVIDO));
        assertFalse(EstadoPedido.RECIBIDO.puedePasarA(EstadoPedido.PAGADO));
    }

    @Test
    void transicionesValidasDesdeEnPreparacion() {
        assertTrue(EstadoPedido.EN_PREPARACION.puedePasarA(EstadoPedido.LISTO));
        assertTrue(EstadoPedido.EN_PREPARACION.puedePasarA(EstadoPedido.CANCELADO));
    }

    @Test
    void transicionesInvalidasDesdeEnPreparacion() {
        assertFalse(EstadoPedido.EN_PREPARACION.puedePasarA(EstadoPedido.RECIBIDO));
        assertFalse(EstadoPedido.EN_PREPARACION.puedePasarA(EstadoPedido.EN_PREPARACION));
        assertFalse(EstadoPedido.EN_PREPARACION.puedePasarA(EstadoPedido.SERVIDO));
        assertFalse(EstadoPedido.EN_PREPARACION.puedePasarA(EstadoPedido.PAGADO));
    }

    @Test
    void transicionesValidasDesdeListo() {
        assertTrue(EstadoPedido.LISTO.puedePasarA(EstadoPedido.SERVIDO));
        assertTrue(EstadoPedido.LISTO.puedePasarA(EstadoPedido.CANCELADO));
    }

    @Test
    void transicionesInvalidasDesdeListo() {
        assertFalse(EstadoPedido.LISTO.puedePasarA(EstadoPedido.RECIBIDO));
        assertFalse(EstadoPedido.LISTO.puedePasarA(EstadoPedido.EN_PREPARACION));
        assertFalse(EstadoPedido.LISTO.puedePasarA(EstadoPedido.LISTO));
        assertFalse(EstadoPedido.LISTO.puedePasarA(EstadoPedido.PAGADO));
    }

    @Test
    void transicionesValidasDesdeServido() {
        assertTrue(EstadoPedido.SERVIDO.puedePasarA(EstadoPedido.PAGADO));
    }

    @Test
    void transicionesInvalidasDesdeServido() {
        assertFalse(EstadoPedido.SERVIDO.puedePasarA(EstadoPedido.RECIBIDO));
        assertFalse(EstadoPedido.SERVIDO.puedePasarA(EstadoPedido.EN_PREPARACION));
        assertFalse(EstadoPedido.SERVIDO.puedePasarA(EstadoPedido.LISTO));
        assertFalse(EstadoPedido.SERVIDO.puedePasarA(EstadoPedido.SERVIDO));
        assertFalse(EstadoPedido.SERVIDO.puedePasarA(EstadoPedido.CANCELADO));
    }

    @Test
    void estadosTerminalesNoTienenTransiciones() {
        for (EstadoPedido destino : EstadoPedido.values()) {
            assertFalse(EstadoPedido.PAGADO.puedePasarA(destino));
            assertFalse(EstadoPedido.CANCELADO.puedePasarA(destino));
        }
    }

    @Test
    void destinoNuloRetornaFalso() {
        for (EstadoPedido origen : EstadoPedido.values()) {
            assertFalse(origen.puedePasarA(null));
        }
    }
}
