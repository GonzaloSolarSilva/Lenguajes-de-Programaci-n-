# Sabor Criollo — Sistema de Gestión Gastronómica

Sistema integral de gestión de pedidos, cocina, caja, inventario y reportes gerenciales para restaurantes, desarrollado para el curso **Lenguajes de Programación** (Universidad Tecnológica del Perú - UTP). Automatiza el ciclo completo de atención gastronómica en salón: apertura de pedidos por mesa, comanda digital de cocina, cobro atómico con liberación de mesa, control de inventario con descuento de recetas y reportes analíticos de ventas por turno.

---

## 1. Arquitectura del Sistema

El sistema implementa una arquitectura desacoplada y orientada a capas bajo los principios de la Programación Orientada a Objetos (herencia, encapsulamiento, polimorfismo y composición):

```
                                      ┌────────────────────────────────────────────────────────┐
                                      │              ARQUITECTURA SABOR CRIOLLO                │
                                      └────────────────────────────────────────────────────────┘

        FRONTEND (Angular 19+)                               BACKEND (Spring Boot 3.5)                         BASE DE DATOS
 ┌──────────────────────────────────┐               ┌─────────────────────────────────────────┐               ┌──────────────┐
 │  Layout & Navegación por Roles  │               │   Security & JWT Filter (Stateless)     │               │  PostgreSQL  │
 │  - authGuard & roleGuard         │               │   - BCrypt / PreAuthorize / CORS       │               │   Supabase   │
 │  - JWT Interceptor               │   HTTP/JSON   │                                         │   JPA/JDBC    │   (Cloud)    │
 │                                  │ ────────────> │   Controllers (REST Endpoints)          │ ────────────> │              │
 │  Páginas (Signals & Computed):   │ <──────────── │   - Auth / Catalogo / Pedido / Reporte  │ <──────────── │  10 tablas   │
 │  - Inicio (Dashboard en Vivo)    │   Bearer JWT  │                                         │  Pool Hikari  │  relacionales│
 │  - Mesas (18 mesas en salón)     │               │   Services (Reglas de Negocio / Locks)  │  (5432)       │  Índices     │
 │  - Carta Digital (8 platos)      │               │   - PedidoService / CatalogoService     │               │  Vista       │
 │  - Pedidos (Comandas activas)    │               │   - ReporteService / AuthService        │               │  auditoría   │
 │  - Cocina (Avance de comanda)    │               │                                         │               └──────────────┘
 │  - Caja (Cobro & Arqueo)         │               │   Repositories (Spring Data JPA)        │
 │  - Inventario & Recetas          │               │   - Bloqueos pesimistas en pagos        │
 │  - Reportes (Ventas & Métodos)   │               │   - Consultas nativas de métricas       │
 └──────────────────────────────────┘               └─────────────────────────────────────────┘
```

### Tecnologías Empleadas
- **Backend:** Java 17 / 21, Spring Boot 3.5, Spring Security, Spring Data JPA, Hibernate, JWT (HMAC-SHA256), Maven 3.9+, Jakarta Validation, Springdoc OpenAPI / Swagger.
- **Frontend:** Angular 19+, TypeScript, Componentes Standalone, Signals & Computed state, HttpClient con interceptor JWT, enrutamiento protegido por Guards, Vitest para pruebas unitarias.
- **Base de Datos:** PostgreSQL 15+ alojado en la nube (Supabase), conexión optimizada mediante pooler transaccional HikariCP con SSL obligatorio.

---

## 2. Requisitos Previos

- **Java Development Kit (JDK):** Versión 17 o 21 instalada (`java -version`).
- **Apache Maven:** Versión 3.9+ (`mvn -version`).
- **Node.js y npm:** Node.js v18.x o v20.x y npm v10+ (`node -v`, `npm -v`).
- **Instancia PostgreSQL en la nube:** Proyecto en Supabase (o PostgreSQL 15+ local/remoto).

---

## 3. Configuración de Variables de Entorno

El backend nunca almacena credenciales ni claves en el código fuente. Se configuran mediante variables de entorno en el sistema operativo o en un archivo `.env` local (no versionado, ver plantilla [.env.example](file:///.env.example)):

| Variable | Descripción | Valor de Ejemplo |
|---|---|---|
| `DB_URL` | URL JDBC de PostgreSQL con SSL habilitado | `jdbc:postgresql://aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require` |
| `DB_USER` | Usuario de conexión (o ID de pooler en Supabase) | `postgres.tu_id_de_proyecto` |
| `DB_PASSWORD` | Contraseña establecida para la base de datos | `tu_contraseña_segura` |
| `JWT_SECRET` | Clave secreta para firma HMAC-SHA256 (mínimo 256 bits) | `SaborCriolloRestauranteClaveSecretaSuperSeguraParaDesarrollo20261129` |
| `JWT_EXPIRATION_MS` | Tiempo de vida del token en milisegundos (24 h) | `86400000` |
| `CORS_ALLOWED_ORIGINS` | Orígenes web autorizados para el frontend | `http://localhost:4200` |
| `APP_SEED_ENABLED` | Si es `true`, carga catálogo de demostración si la BD está vacía | `false` |

### Definición en PowerShell (Windows):
```powershell
$env:DB_URL="jdbc:postgresql://aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require"
$env:DB_USER="postgres.tu_id_de_proyecto"
$env:DB_PASSWORD="tu_contraseña_segura"
$env:JWT_SECRET="SaborCriolloRestauranteClaveSecretaSuperSeguraParaDesarrollo20261129"
```

### Definición en Linux / macOS (Bash / Zsh):
```bash
export DB_URL="jdbc:postgresql://aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require"
export DB_USER="postgres.tu_id_de_proyecto"
export DB_PASSWORD="tu_contraseña_segura"
export JWT_SECRET="SaborCriolloRestauranteClaveSecretaSuperSeguraParaDesarrollo20261129"
```

---

## 4. Instalación y Puesta en Marcha

### 4.1 Base de Datos (Supabase)
1. Inicia sesión en [Supabase](https://supabase.com) y crea un nuevo proyecto.
2. Ingresa al menú **SQL Editor**.
3. Ejecuta el script DDL ubicado en [sql/schema.sql](file:///sql/schema.sql) para crear las 10 tablas relacionales, índices y vistas.

### 4.2 Ejecución del Backend (Spring Boot en puerto 8080)
Desde la raíz del proyecto:
```bash
# Compilar y ejecutar la aplicación
mvn spring-boot:run
```
Al iniciar, la API REST queda disponible en:
- API Base: `http://localhost:8080/api`
- Documentación interactiva Swagger UI: `http://localhost:8080/swagger-ui.html`
- OpenAPI JSON Spec: `http://localhost:8080/v3/api-docs`

### 4.3 Ejecución del Frontend (Angular en puerto 4200)
Desde una nueva terminal, ingresa al directorio `frontend`:
```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start
```
Abre tu navegador en `http://localhost:4200`.

---

## 5. Usuarios y Roles de Demostración

Todos los usuarios de demostración tienen la contraseña predeterminada: `123456`.

| Usuario | Nombre Completo | Rol | Turno / Estación | Permisos Principales |
|---|---|---|---|---|
| `mesero1` | Carlos Quispe | `MESERO` | Mañana | Salón, mesas, comandas, agregar platos, marcar servido |
| `mesero2` | Lucía Rojas | `MESERO` | Tarde | Salón, mesas, comandas del turno tarde |
| `cocinero1` | Pedro Huamán | `COCINERO` | Fondos | Panel de cocina, avance de preparación, recetas, inventario |
| `cajero1` | Ana Torres | `CAJERO` | General | Cobro en caja, liberación de mesas, historial y arqueo |
| `admin` | Admin Sabor Criollo | `ADMINISTRADOR` | General | Acceso integral: catálogo, reposición de stock, reportes gerenciales |

---

## 6. Módulos y Funcionalidades Implementadas

1. **Autenticación & Seguridad JWT:**
   - Inicio de sesión con autenticación stateless y firma segura HMAC-SHA256.
   - Protección contra suplantación: el backend resuelve la identidad del usuario directamente desde el token JWT.
   - Manejo centralizado de errores HTTP 401 (Unauthorized) y HTTP 403 (Forbidden) con RFC 7807 Problem Details.
2. **Gestión de Salón (18 Mesas):**
   - Estado en tiempo real: `LIBRE`, `OCUPADA`, `RESERVADA`, `FUERA_DE_SERVICIO`.
   - Apertura de pedido por mesa ocupando automáticamente la mesa seleccionada.
3. **Carta Digital & Fotografías de Platos:**
   - 8 productos emblemáticos clasificados en Entradas, Platos de Fondo, Postres y Bebidas.
   - Fotografías gastronómicas locales de alta calidad con fallback SVG.
4. **Ciclo de Comandas y Atención de Pedidos:**
   - Flujo estricto de estados: `RECIBIDO` &rarr; `EN_PREPARACION` &rarr; `LISTO` &rarr; `SERVIDO` &rarr; `PAGADO`.
   - Bloqueo de modificación de líneas de pedido una vez que la comanda ingresa a cocina.
5. **Panel de Cocina:**
   - Vista en tiempo real para cocineros, organizada por estación gastronómica.
   - Botón de avance de un clic con asignación automática del cocinero responsable.
6. **Módulo de Caja y Cobros:**
   - Cobro exclusivo de pedidos en estado `SERVIDO`.
   - Prevención estricta de pagos duplicados mediante verificación y bloqueo pesimista (`PESSIMISTIC_WRITE`).
   - Liberación automática de la mesa y descuento atómico de insumos al registrar el pago.
   - Métodos soportados: Efectivo (con cálculo de vuelto), Tarjeta de Débito/Crédito y Billeteras Digitales (Yape / Plin).
7. **Control de Inventario & Consulta de Recetas:**
   - Semáforo de stock (óptimo vs. bajo mínimo).
   - Alertas críticas de insumos por debajo del stock de seguridad.
   - Formulario de reposición con cálculo proyectado de nuevo stock (restringido a Administrador).
   - Consulta de recetas asociadas a cada plato con verificación de disponibilidad de insumos en bodega.
8. **Reportes Gerenciales de Ventas & Métricas:**
   - Filtros dinámicos por rango de fechas (hoy, 7 días, mes, histórico).
   - Desglose de ingresos y platos vendidos agrupados por turno (*Mañana*, *Tarde*, *Noche*).
   - Desglose y gráfico de facturación por método de pago.
   - Auditoría de comprobantes emitidos.
9. **Dashboard Operacional:**
   - Indicadores clave (KPIs) en tiempo real: ocupación del salón, comandas activas, ventas del día e insumos críticos.
   - Gráfico donut de ocupación y barras de flujo de pedidos.
   - Tabla de pedidos recientes y accesos rápidos adaptados al rol.

---

## 7. Ejecución de Pruebas Unitarias

### Backend (68 pruebas JUnit 5)
```bash
mvn test
```
- Cobertura completa del dominio: `CajeroTest`, `EstadoPedidoTest`, `InsumoTest`, `MesaTest`, `MeseroTest`, `PedidoTest`, `ProductoTest`, `TurnoTest`, `JwtServiceTest`.
- Resultado: **68 tests exitosos, 0 fallos, 0 errores.**

### Frontend (60 pruebas Vitest)
```bash
cd frontend
npm test -- --watch=false
```
- Cobertura de servicios y componentes: `inicio`, `mesas`, `carta`, `pedidos`, `cocina`, `caja`, `inventario`, `reportes`.
- Resultado: **60 tests exitosos en 15 suites, 0 fallos.**

### Compilación de Producción Frontend
```bash
cd frontend
npm run build
```
- Resultado: **Bundle generado exitosamente en `frontend/dist/frontend`.**

---

## 8. Recursos Fotográficos y Licencias

Todas las fotografías de la carta digital se encuentran almacenadas como recursos locales offline en `frontend/public/assets/dishes/`:

| Archivo Local | Plato | Fuente Original | Licencia / Uso |
|---|---|---|---|
| `ceviche-clasico.jpg` | Ceviche clásico | Gastronomía peruana tradicional / Wikimedia Commons | Creative Commons / Dominio Público |
| `causa-limena.jpg` | Causa limeña | Cocina criolla / Wikimedia Commons | Creative Commons CC-BY-SA |
| `lomo-saltado.jpg` | Lomo saltado | Fotografía gastronómica / Unsplash | Unsplash License (Uso libre educativo) |
| `aji-de-gallina.jpg` | Ají de gallina | Gastronomía limeña / Wikimedia Commons | Creative Commons CC-BY-SA |
| `arroz-con-pollo.jpg` | Arroz con pollo | Cocina tradicional / Unsplash | Unsplash License (Uso libre educativo) |
| `suspiro-limeno.jpg` | Suspiro limeño | Repostería tradicional / Wikimedia Commons | Creative Commons CC-BY-SA |
| `chicha-morada.jpg` | Chicha morada | Bebida artesanal / Wikimedia Commons | Creative Commons CC0 |
| `inca-kola.jpg` | Inca Kola 500 ml | Bebida comercial / Fotografía referencial de producto | Fair Use (Uso educativo e ilustrativo) |
| `plato-default.svg` | Fallback plato | Vectorial SVG original del proyecto | Licencia MIT del proyecto |

---

## 9. Limitaciones del Sistema y Mejoras Futuras

### Limitaciones Actuales
1. **Pasarela de pagos en línea:** El sistema registra y audita los pagos en caja pero no procesa directamente transacciones con pasarelas bancarias externas (Niubiz, Stripe, Mercado Pago) ni emite QR dinámico en tiempo real.
2. **Facturación electrónica SUNAT:** El comprobante emitido es un ticket de control interno de caja; no se conecta con un Operador de Servicios Electrónicos (OSE) para generar XML UBL firmados digitalmente.
3. **Comunicación en tiempo real:** La sincronización de pedidos entre salón y cocina se basa en actualización reactiva mediante Signals de Angular y sondeo (polling); no cuenta con WebSockets bidireccionales activos.

### Mejoras Futuras Recomendadas
1. **Sincronización WebSocket (STOMP / SSE):** Notificaciones instantáneas *push* hacia la pantalla de cocina cuando un mesero registra un pedido, y hacia el mesero cuando la comanda está marcada como `LISTO`.
2. **Módulo de Facturación Electrónica:** Generación de Boletas y Facturas electrónicas con código QR y envío automático de comprobantes PDF al correo del cliente.
3. **Impresión de Comandas:** Integración con impresoras térmicas ESC/POS (impresora de comanda en cocina e impresora de tickets en caja).
4. **Reservas y Fidelización:** Módulo de reservas de mesas con anticipación y acumulación de puntos de fidelización por cliente.
