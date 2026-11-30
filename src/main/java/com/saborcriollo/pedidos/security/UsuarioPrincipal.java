package com.saborcriollo.pedidos.security;

import java.util.Collection;
import java.util.List;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import com.saborcriollo.pedidos.model.Usuario;

/**
 * Adaptador que envuelve a la entidad Usuario para la integración con Spring Security.
 */
public class UsuarioPrincipal implements UserDetails {

    private final Usuario usuario;
    private final List<SimpleGrantedAuthority> authorities;

    public UsuarioPrincipal(Usuario usuario) {
        this.usuario = usuario;
        this.authorities = List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getRol()));
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return authorities;
    }

    @Override
    public String getPassword() {
        // En la superclase Usuario el passwordHash es privado; para autenticación interna de Spring
        // se usa la verificación directa o el getter si existe.
        return "";
    }

    @Override
    public String getUsername() {
        return usuario.getUsername();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return usuario.isActivo();
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public Long getIdUsuario() {
        return usuario.getIdUsuario();
    }

    public String getRol() {
        return usuario.getRol();
    }

    public String getNombreCompleto() {
        return usuario.getNombreCompleto();
    }
}
