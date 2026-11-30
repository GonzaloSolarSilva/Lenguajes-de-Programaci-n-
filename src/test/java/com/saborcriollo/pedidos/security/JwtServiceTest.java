package com.saborcriollo.pedidos.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.saborcriollo.pedidos.model.Mesero;
import com.saborcriollo.pedidos.model.enums.Turno;

/**
 * Pruebas unitarias para JwtService: generación, extracción de claims y validación de expiración.
 */
class JwtServiceTest {

    private JwtService jwtService;
    private Mesero mesero;
    private UsuarioPrincipal userDetails;

    @BeforeEach
    void setup() {
        // Clave de prueba de al menos 256 bits
        jwtService = new JwtService("ClaveSecretaDePruebaParaUnitTestingIntegracionSecurity20261129", 3600000L);
        mesero = new Mesero("Carlos", "Quispe", "mesero1", "123456", Turno.MANANA);
        userDetails = new UsuarioPrincipal(mesero);
    }

    @Test
    void generarTokenYExtraerClaimsCorrectamente() {
        String token = jwtService.generarToken(mesero);

        assertNotNull(token);
        assertEquals("mesero1", jwtService.extractUsername(token));
        assertEquals("MESERO", jwtService.extractRol(token));
        assertTrue(jwtService.validateToken(token, userDetails));
        assertFalse(jwtService.isTokenExpired(token));
    }

    @Test
    void tokenConUsuarioDiferenteEsInvalido() {
        String token = jwtService.generarToken(mesero);
        Mesero otroMesero = new Mesero("Lucia", "Rojas", "mesero2", "123456", Turno.TARDE);
        UsuarioPrincipal otroUserDetails = new UsuarioPrincipal(otroMesero);

        assertFalse(jwtService.validateToken(token, otroUserDetails));
    }

    @Test
    void tokenExpiradoEsDetectado() throws InterruptedException {
        // Token con duración de 1 milisegundo
        String tokenExpirado = jwtService.generarTokenConExpiracion(mesero, 1L);
        Thread.sleep(15); // Esperar a que expire

        assertTrue(jwtService.isTokenExpired(tokenExpirado));
        assertFalse(jwtService.validateToken(tokenExpirado, userDetails));
    }

    @Test
    void tokenManipuladoOMalformadoEsInvalido() {
        assertFalse(jwtService.validateToken("token.invalido.malformado", userDetails));
        assertFalse(jwtService.validateToken("", userDetails));
        assertFalse(jwtService.validateToken(null, userDetails));
    }
}
