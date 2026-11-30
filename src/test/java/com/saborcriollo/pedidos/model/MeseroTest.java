package com.saborcriollo.pedidos.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import org.junit.jupiter.api.Test;

import com.saborcriollo.pedidos.model.enums.EstadoMesa;
import com.saborcriollo.pedidos.model.enums.Turno;

/**
 * Pruebas unitarias de la entidad Mesero y la asignación del turno en los pedidos.
 */
class MeseroTest {

    @Test
    void meseroConTurnoAsignadoEstableceElTurnoDelPedido() {
        Mesero meseroManana = new Mesero("Carlos", "Quispe", "mesero1", "123456", Turno.MANANA);
        Mesa mesa = new Mesa(1, 4);

        Pedido pedido = meseroManana.registrarPedido(mesa);

        assertEquals(Turno.MANANA, pedido.getTurno(), "El pedido debe heredar el turno de la mañana del mesero");
        assertEquals(EstadoMesa.OCUPADA, mesa.getEstado());
    }

    @Test
    void meseroConTurnoTardeEstableceElTurnoTardeEnElPedido() {
        Mesero meseroTarde = new Mesero("Lucia", "Rojas", "mesero2", "123456", Turno.TARDE);
        Mesa mesa = new Mesa(2, 4);

        Pedido pedido = meseroTarde.registrarPedido(mesa);

        assertEquals(Turno.TARDE, pedido.getTurno(), "El pedido debe heredar el turno de la tarde del mesero");
    }

    @Test
    void meseroConTurnoNuloCalculaTurnoSegunHoraActual() {
        Mesero meseroSinTurno = new Mesero("Juan", "Perez", "mesero3", "123456", null);
        Mesa mesa = new Mesa(3, 4);

        Pedido pedido = meseroSinTurno.registrarPedido(mesa);

        assertNotNull(pedido.getTurno(), "El turno del pedido no debe ser nulo aún si el mesero no tiene turno fijo");
    }

    @Test
    void meseroPermiteEspecificarTurnoExplícito() {
        Mesero mesero = new Mesero("Carlos", "Quispe", "mesero1", "123456", Turno.MANANA);
        Mesa mesa = new Mesa(4, 4);

        Pedido pedido = mesero.registrarPedido(mesa, Turno.NOCHE);

        assertEquals(Turno.NOCHE, pedido.getTurno());
    }

    @Test
    void meseroRolRetornaMesero() {
        Mesero mesero = new Mesero("Carlos", "Quispe", "mesero1", "123456", Turno.MANANA);
        assertEquals("MESERO", mesero.getRol());
        assertEquals("Carlos Quispe", mesero.getNombreCompleto());
    }

    @Test
    void meseroModificarTurno() {
        Mesero mesero = new Mesero("Carlos", "Quispe", "mesero1", "123456", Turno.MANANA);
        mesero.setTurno(Turno.TARDE);
        assertEquals(Turno.TARDE, mesero.getTurno());
    }
}
