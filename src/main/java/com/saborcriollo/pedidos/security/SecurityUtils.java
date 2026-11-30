package com.saborcriollo.pedidos.security;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import com.saborcriollo.pedidos.model.Usuario;

/**
 * Utilidades para acceder a la identidad verificada del usuario autenticado en el contexto de seguridad.
 * Evita la suplantación de identidad impidiendo confiar en identificadores enviados en el cuerpo del request.
 */
@Component
public class SecurityUtils {

    /** Obtiene el principal autenticado del contexto actual. */
    public UsuarioPrincipal getUsuarioAutenticado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UsuarioPrincipal principal) {
            return principal;
        }
        throw new AccessDeniedException("No se encontró un usuario autenticado en la sesión actual");
    }

    /** Obtiene el ID del usuario autenticado verificado en el token. */
    public Long getIdUsuarioAutenticado() {
        return getUsuarioAutenticado().getIdUsuario();
    }

    /** Obtiene el rol del usuario autenticado verificado en el token. */
    public String getRolAutenticado() {
        return getUsuarioAutenticado().getRol();
    }

    /** Obtiene la entidad Usuario subyacente del usuario autenticado. */
    public Usuario getEntidadUsuarioAutenticado() {
        return getUsuarioAutenticado().getUsuario();
    }

    /** Verifica si el usuario actual posee el rol ADMINISTRADOR. */
    public boolean esAdministrador() {
        return "ADMINISTRADOR".equalsIgnoreCase(getRolAutenticado());
    }

    /**
     * Valida que una operación ejecutada para un idUsuario objetivo coincida con el usuario
     * autenticado, salvo que el usuario actual sea ADMINISTRADOR.
     */
    public void validarMismoUsuarioOAdmin(Long idUsuarioObjetivo) {
        if (esAdministrador()) {
            return;
        }
        Long idAutenticado = getIdUsuarioAutenticado();
        if (idUsuarioObjetivo != null && !idAutenticado.equals(idUsuarioObjetivo)) {
            throw new AccessDeniedException(
                    "Operación rechazada por seguridad: no tiene permisos para actuar en nombre de otro usuario (ID "
                    + idUsuarioObjetivo + ")");
        }
    }
}
