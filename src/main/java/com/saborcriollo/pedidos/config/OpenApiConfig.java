package com.saborcriollo.pedidos.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

/**
 * Configuración de OpenAPI 3.0 / Swagger UI para la documentación interactiva de la API REST.
 * Configura soporte global para autenticación mediante Bearer Token JWT.
 */
@Configuration
public class OpenApiConfig {

    private static final String SECURITY_SCHEME_NAME = "BearerAuth";

    @Bean
    public OpenAPI saborCriolloOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Sabor Criollo — API de Gestión de Pedidos")
                        .description("API REST para el ciclo de atención de restaurante: autenticación JWT, gestión de mesas, "
                                + "carta de productos, comandas de cocina, control de stock y reportes de ventas.")
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Equipo de Desarrollo Sabor Criollo")
                                .email("contacto@saborcriollo.pe"))
                        .license(new License()
                                .name("Uso Académico UTP")
                                .url("https://www.utp.edu.pe")))
                .addSecurityItem(new SecurityRequirement().addList(SECURITY_SCHEME_NAME))
                .components(new Components()
                        .addSecuritySchemes(SECURITY_SCHEME_NAME,
                                new SecurityScheme()
                                        .name(SECURITY_SCHEME_NAME)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                                        .description("Ingrese su token JWT obtenido en /api/auth/login")));
    }
}
