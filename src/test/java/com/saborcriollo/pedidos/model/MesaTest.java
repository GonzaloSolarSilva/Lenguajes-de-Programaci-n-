package com.saborcriollo.pedidos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

import com.saborcriollo.pedidos.exception.ReglaNegocioException;
import com.saborcriollo.pedidos.model.enums.EstadoMesa;

/**
 * Pruebas unitarias de la entidad Mesa: ciclo de estados y validación de atributos.
 */
class MesaTest {

    @Test
    void mesaIniciaEnEstadoLibre() {
        Mesa mesa = new Mesa(1, 4);
        assertEquals(EstadoMesa.LIBRE, mesa.getEstado());
        assertEquals(1, mesa.getNumero());
        assertEquals(4, mesa.getCapacidad());
    }

    @Test
    void ocuparMesaCambiaEstadoAOcupada() {
        Mesa mesa = new Mesa(1, 4);
        mesa.ocupar();
        assertEquals(EstadoMesa.OCUPADA, mesa.getEstado());
    }

    @Test
    void ocuparMesaYaOcupadaLanzaExcepcion() {
        Mesa mesa = new Mesa(1, 4);
        mesa.ocupar();
        ReglaNegocioException ex = assertThrows(ReglaNegocioException.class, mesa::ocupar);
        assertEquals("La mesa 1 ya está ocupada", ex.getMessage());
    }

    @Test
    void liberarMesaRestableceEstadoALibre() {
        Mesa mesa = new Mesa(1, 4);
        mesa.ocupar();
        mesa.liberar();
        assertEquals(EstadoMesa.LIBRE, mesa.getEstado());
    }

    @Test
    void liberarMesaYaLibrePermaneceLibre() {
        Mesa mesa = new Mesa(1, 4);
        mesa.liberar();
        assertEquals(EstadoMesa.LIBRE, mesa.getEstado());
    }

    @Test
    void mesaConNumeroInvalidoLanzaExcepcion() {
        assertThrows(ReglaNegocioException.class, () -> new Mesa(0, 4));
        assertThrows(ReglaNegocioException.class, () -> new Mesa(-1, 4));
    }

    @Test
    void mesaConCapacidadInvalidaLanzaExcepcion() {
        assertThrows(ReglaNegocioException.class, () -> new Mesa(1, 0));
        assertThrows(ReglaNegocioException.class, () -> new Mesa(1, -2));
    }
}
