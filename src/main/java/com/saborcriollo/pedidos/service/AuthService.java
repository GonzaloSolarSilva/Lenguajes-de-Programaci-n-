package com.saborcriollo.pedidos.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.saborcriollo.pedidos.dto.LoginRequest;
import com.saborcriollo.pedidos.dto.LoginResponse;
import com.saborcriollo.pedidos.dto.UserProfileResponse;
import com.saborcriollo.pedidos.exception.CredencialesInvalidasException;
import com.saborcriollo.pedidos.model.Usuario;
import com.saborcriollo.pedidos.repository.UsuarioRepository;
import com.saborcriollo.pedidos.security.JwtService;
import com.saborcriollo.pedidos.security.SecurityUtils;

/**
 * Servicio de autenticación: validación de credenciales con BCrypt, emisión de tokens JWT
 * y consulta del perfil del usuario actualmente autenticado.
 */
@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;
    private final SecurityUtils securityUtils;

    public AuthService(UsuarioRepository usuarioRepository, JwtService jwtService, SecurityUtils securityUtils) {
        this.usuarioRepository = usuarioRepository;
        this.jwtService = jwtService;
        this.securityUtils = securityUtils;
    }

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest req) {
        Usuario usuario = usuarioRepository.findByUsername(req.username())
                .filter(u -> u.autenticar(req.password()))
                .orElseThrow(CredencialesInvalidasException::new);

        String token = jwtService.generarToken(usuario);
        return LoginResponse.of(token, usuario);
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getPerfilAutenticado() {
        Usuario usuario = securityUtils.getEntidadUsuarioAutenticado();
        // Recargar desde repositorio si fuera necesario para asegurar estado fresco
        Usuario fresh = usuarioRepository.findById(usuario.getIdUsuario()).orElse(usuario);
        return UserProfileResponse.from(fresh);
    }
}
