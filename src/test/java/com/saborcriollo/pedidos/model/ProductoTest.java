package com.saborcriollo.pedidos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.saborcriollo.pedidos.exception.ReglaNegocioException;
import com.saborcriollo.pedidos.model.enums.Estacion;

/**
 * Pruebas unitarias de Producto: validaciones de creación, precio y disponibilidad.
 */
class ProductoTest {

    private Categoria fondos;

    @BeforeEach
    void setup() {
        fondos = new Categoria("Platos de fondo");
    }

    @Test
    void crearProductoValidoIniciaDisponible() {
        Producto producto = new Producto("Lomo saltado", "Lomo con papas", new BigDecimal("32.00"), Estacion.FONDOS, fondos);

        assertEquals("Lomo saltado", producto.getNombre());
        assertEquals(new BigDecimal("32.00"), producto.getPrecio());
        assertEquals(Estacion.FONDOS, producto.getEstacion());
        assertEquals(fondos, producto.getCategoria());
        assertTrue(producto.isDisponible());
        assertTrue(producto.verificarDisponibilidad());
    }

    @Test
    void cambiarDisponibilidadActualizaEstado() {
        Producto producto = new Producto("Lomo saltado", "Lomo con papas", new BigDecimal("32.00"), Estacion.FONDOS, fondos);
        producto.setDisponible(false);

        assertFalse(producto.isDisponible());
        assertFalse(producto.verificarDisponibilidad());
    }

    @Test
    void productoConNombreVacioLanzaExcepcion() {
        assertThrows(ReglaNegocioException.class,
                () -> new Producto("", "Desc", new BigDecimal("20.00"), Estacion.FONDOS, fondos));
        assertThrows(ReglaNegocioException.class,
                () -> new Producto("   ", "Desc", new BigDecimal("20.00"), Estacion.FONDOS, fondos));
        assertThrows(ReglaNegocioException.class,
                () -> new Producto(null, "Desc", new BigDecimal("20.00"), Estacion.FONDOS, fondos));
    }

    @Test
    void productoConPrecioInvalidoLanzaExcepcion() {
        assertThrows(ReglaNegocioException.class,
                () -> new Producto("Lomo", "Desc", new BigDecimal("-1.00"), Estacion.FONDOS, fondos));
        assertThrows(ReglaNegocioException.class,
                () -> new Producto("Lomo", "Desc", null, Estacion.FONDOS, fondos));
    }

    @Test
    void productoSinEstacionOCategoriaLanzaExcepcion() {
        assertThrows(ReglaNegocioException.class,
                () -> new Producto("Lomo", "Desc", new BigDecimal("20.00"), null, fondos));
        assertThrows(ReglaNegocioException.class,
                () -> new Producto("Lomo", "Desc", new BigDecimal("20.00"), Estacion.FONDOS, null));
    }
}
