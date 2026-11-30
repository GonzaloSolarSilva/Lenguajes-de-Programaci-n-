package com.saborcriollo.pedidos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

import com.saborcriollo.pedidos.exception.ReglaNegocioException;

class InsumoTest {

    private Insumo pescado() {
        return new Insumo("Pescado", "kg", new BigDecimal("5.000"), new BigDecimal("1.000"));
    }

    @Test
    void descontarStockReduceLasExistencias() {
        Insumo insumo = pescado();
        insumo.descontarStock(new BigDecimal("2.000"));
        assertEquals(0, new BigDecimal("3.000").compareTo(insumo.getStockActual()));
    }

    @Test
    void noSePuedeDescontarMasDeLoDisponible() {
        Insumo insumo = pescado();
        assertFalse(insumo.hayStock(new BigDecimal("6.000")));
        assertThrows(ReglaNegocioException.class, () -> insumo.descontarStock(new BigDecimal("6.000")));
    }

    @Test
    void descontarCantidadCeroONulaLanzaExcepcion() {
        Insumo insumo = pescado();
        assertThrows(ReglaNegocioException.class, () -> insumo.descontarStock(BigDecimal.ZERO));
        assertThrows(ReglaNegocioException.class, () -> insumo.descontarStock(new BigDecimal("-1.000")));
        assertThrows(ReglaNegocioException.class, () -> insumo.descontarStock(null));
    }

    @Test
    void descontarCantidadExactaDejaStockEnCero() {
        Insumo insumo = pescado();
        insumo.descontarStock(new BigDecimal("5.000"));
        assertEquals(0, BigDecimal.ZERO.compareTo(insumo.getStockActual()));
        assertTrue(insumo.estaBajoMinimo());
    }

    @Test
    void reponerStockSumaYDetectaStockMinimo() {
        Insumo insumo = pescado();
        insumo.descontarStock(new BigDecimal("4.500"));
        assertTrue(insumo.estaBajoMinimo());
        insumo.reponerStock(new BigDecimal("10.000"));
        assertFalse(insumo.estaBajoMinimo());
    }

    @Test
    void reponerCantidadNoPositivaFalla() {
        assertThrows(ReglaNegocioException.class, () -> pescado().reponerStock(BigDecimal.ZERO));
        assertThrows(ReglaNegocioException.class, () -> pescado().reponerStock(new BigDecimal("-2.000")));
        assertThrows(ReglaNegocioException.class, () -> pescado().reponerStock(null));
    }

    @Test
    void stockIgualAlMinimoSeConsideraBajoMinimo() {
        Insumo insumo = new Insumo("Sal", "kg", new BigDecimal("1.000"), new BigDecimal("1.000"));
        assertTrue(insumo.estaBajoMinimo());
    }

    @Test
    void hayStockConCantidadNulaONegativaRetornaFalso() {
        Insumo insumo = pescado();
        assertFalse(insumo.hayStock(null));
        assertFalse(insumo.hayStock(new BigDecimal("-1.000")));
    }
}
