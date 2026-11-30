package com.saborcriollo.pedidos.dto;

import com.saborcriollo.pedidos.model.Cocinero;
import com.saborcriollo.pedidos.model.Mesero;
import com.saborcriollo.pedidos.model.Usuario;

/**
 * Respuesta del inicio de sesión exitoso que contiene el token JWT y los datos del usuario.
 */
public record LoginResponse(
        String token,
        String tipo,
        Long idUsuario,
        String username,
        String nombreCompleto,
        String rol,
        String turno,
        String estacion
) {
    public LoginResponse(Long idUsuario, String nombreCompleto, String rol) {
        this(null, "Bearer", idUsuario, null, nombreCompleto, rol, null, null);
    }

    public static LoginResponse of(String token, Usuario u) {
        String turno = (u instanceof Mesero m && m.getTurno() != null) ? m.getTurno().name() : null;
        String estacion = (u instanceof Cocinero c && c.getEstacion() != null) ? c.getEstacion().name() : null;
        return new LoginResponse(
                token,
                "Bearer",
                u.getIdUsuario(),
                u.getUsername(),
                u.getNombreCompleto(),
                u.getRol(),
                turno,
                estacion
        );
    }
}
