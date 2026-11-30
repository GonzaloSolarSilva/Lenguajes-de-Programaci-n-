# ==============================================================================
# Sabor Criollo — Dockerfile Multietapa Optimizado para Spring Boot
# ==============================================================================

# ETAPA 1: Compilación del artefacto JAR con Maven y OpenJDK 17
FROM maven:3.9.9-eclipse-temurin-17 AS builder

WORKDIR /build

# 1. Copiar descriptor pom.xml y precargar dependencias en caché
COPY pom.xml .
RUN mvn dependency:go-offline -B

# 2. Copiar código fuente y compilar
COPY src ./src
RUN mvn clean package -DskipTests -B

# ==============================================================================
# ETAPA 2: Imagen de ejecución optimizada (JRE 17 Slim) para Render
# ==============================================================================
FROM eclipse-temurin:17-jre-jammy

WORKDIR /app

# Crear usuario y grupo de sistema sin privilegios de root
RUN groupadd -r spring && useradd -r -g spring spring
USER spring:spring

# Copiar el ejecutable generado en la etapa de compilación
COPY --from=builder --chown=spring:spring /build/target/*.jar app.jar

# Configuración de entorno y optimización de memoria para contenedores con recursos limitados (Render Free Tier 512MB RAM)
ENV PORT=8080 \
    SPRING_PROFILES_ACTIVE=prod \
    JAVA_OPTS="-XX:+UseContainerSupport -XX:MaxRAMPercentage=75.0 -XX:InitialRAMPercentage=50.0 -XX:+ExitOnOutOfMemoryError -Xss256k"

# Puerto por defecto (Render sobreescribe la variable de entorno PORT en tiempo de ejecución)
EXPOSE 8080

# Iniciar Spring Boot delegando el puerto dinámico de Render
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -Dserver.port=${PORT:-8080} -jar app.jar"]
