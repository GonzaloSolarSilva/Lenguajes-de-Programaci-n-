package com.saborcriollo.pedidos.dto;

import com.saborcriollo.pedidos.model.Cocinero;
import com.saborcriollo.pedidos.model.Mesero;
import com.saborcriollo.pedidos.model.Usuario;

/**
 * Información completa del perfil del usuario autenticado devuelta por GET /api/auth/me.
 */
public record UserProfileResponse(
        Long idUsuario,
        String username,
        String nombres,
        String apellidos,
        String nombreCompleto,
        String rol,
        String turno,
        String estacion,
        boolean activo
) {
    public static UserProfileResponse from(Usuario u) {
        String turno = (u instanceof Mesero m && m.getTurno() != null) ? m.getTurno().name() : null;
        String estacion = (u instanceof Cocinero c && c.getEstacion() != null) ? c.getEstacion().name() : null;
        return new UserProfileResponse(
                u.getIdUsuario(),
                u.getUsername(),
                u.getNombres(),
                u.getApellidos(),
                u.getNombreCompleto(),
                u.getRol(),
                turno,
                estacion,
                u.isActivo()
        );
    }
}
