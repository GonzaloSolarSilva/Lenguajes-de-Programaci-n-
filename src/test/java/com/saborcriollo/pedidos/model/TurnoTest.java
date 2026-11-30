package com.saborcriollo.pedidos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalTime;

import org.junit.jupiter.api.Test;

import com.saborcriollo.pedidos.model.enums.Turno;

/**
 * Pruebas unitarias para la asignación y cálculo de turnos según las reglas de negocio.
 */
class TurnoTest {

    @Test
    void horasMananaAsignanTurnoManana() {
        assertEquals(Turno.MANANA, Turno.deHora(LocalTime.of(0, 0)));
        assertEquals(Turno.MANANA, Turno.deHora(LocalTime.of(8, 30)));
        assertEquals(Turno.MANANA, Turno.deHora(LocalTime.of(14, 59)));
    }

    @Test
    void horasTardeAsignanTurnoTarde() {
        assertEquals(Turno.TARDE, Turno.deHora(LocalTime.of(15, 0)));
        assertEquals(Turno.TARDE, Turno.deHora(LocalTime.of(17, 45)));
        assertEquals(Turno.TARDE, Turno.deHora(LocalTime.of(19, 59)));
    }

    @Test
    void horasNocheAsignanTurnoNoche() {
        assertEquals(Turno.NOCHE, Turno.deHora(LocalTime.of(20, 0)));
        assertEquals(Turno.NOCHE, Turno.deHora(LocalTime.of(22, 15)));
        assertEquals(Turno.NOCHE, Turno.deHora(LocalTime.of(23, 59)));
    }

    @Test
    void horaNulaRetornaTurnoPorDefectoManana() {
        assertEquals(Turno.MANANA, Turno.deHora(null));
    }
}
