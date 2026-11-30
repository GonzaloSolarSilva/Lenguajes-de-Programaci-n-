package com.saborcriollo.pedidos.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.saborcriollo.pedidos.dto.LoginRequest;
import com.saborcriollo.pedidos.dto.LoginResponse;
import com.saborcriollo.pedidos.dto.UserProfileResponse;
import com.saborcriollo.pedidos.service.AuthService;

import jakarta.validation.Valid;

/**
 * Controlador de autenticación: login público y consulta del perfil del usuario autenticado.
 */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserProfileResponse me() {
        return authService.getPerfilAutenticado();
    }
}
