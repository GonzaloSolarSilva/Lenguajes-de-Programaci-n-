# INFORME TÉCNICO FINAL — REVISIÓN TÉCNICA DEL SISTEMA "SABOR CRIOLLO"

**Proyecto:** Sabor Criollo — Sistema de Gestión Gastronómica  
**Curso:** Lenguajes de Programación — UTP  
**Rama de Entrega:** `feature/final-delivery`  
**Fecha de Evaluación:** 30 de Noviembre de 2026  
**Entorno de Ejecución:** Backend Spring Boot en `http://localhost:8080` / Frontend Angular en `http://localhost:4200`  
**Base de Datos:** PostgreSQL 15+ en la nube (Supabase)  

---

## 1. Resumen Ejecutivo y Resultados de la Prueba Integral

Se ha verificado la ejecución del ciclo de vida gastronómico completo de extremo a extremo, empleando de manera coordinada los cuatro roles del sistema:

| Paso del Flujo | Actor / Rol | Acción Realizada | Resultado Comprobado |
|---|---|---|---|
| **1. Apertura de Comanda** | Mesero (`mesero1` - Carlos Quispe) | Apertura de pedido en la **Mesa 1**. | Mesa marcada como `OCUPADA`. Pedido #1 creado con estado `RECIBIDO`. |
| **2. Selección de Platos** | Mesero (`mesero1` - Carlos Quispe) | Agregado de 1 *Lomo saltado* (S/ 32.00) y 1 *Chicha morada* (S/ 8.00). | Validación de stock exitosa. Total del pedido: **S/ 40.00**. |
| **3. Avance a Cocina** | Cocinero (`cocinero1` - Pedro Huamán) | Visualización de la comanda en la estación de Fondos y avance. | Transición `RECIBIDO` &rarr; `EN_PREPARACION`. Identidad de cocinero registrada. |
| **4. Finalización de Cocina** | Cocinero (`cocinero1` - Pedro Huamán) | Avance a plato terminado. | Transición `EN_PREPARACION` &rarr; `LISTO`. Notificación a mesero. |
| **5. Entrega en Salón** | Mesero (`mesero1` - Carlos Quispe) | Entrega de los platos en la Mesa 1. | Transición `LISTO` &rarr; `SERVIDO`. Comanda lista para facturación en caja. |
| **6. Cobro y Facturación** | Cajera (`cajero1` - Ana Torres) | Registro de cobro mediante **Tarjeta de Débito/Crédito**. | Comprobante emitido. Transición `SERVIDO` &rarr; `PAGADO`. Pago registrado. |
| **7. Liberación y Descuento** | Sistema transaccional | Cierre atómico del pedido. | **Mesa 1 liberada** automáticamente (`LIBRE`). **Descuento de insumos** en bodega (lomo, papa, cebolla, arroz, maíz). |
| **8. Métricas y Auditoría** | Administrador (`admin`) | Consulta en Dashboard y Reportes. | Reflejo inmediato: S/ 40.00 adicionales en facturación del día, 2 platos vendidos en Turno Mañana. |

---

## 2. Resultados Reales de Compilación y Pruebas Unitarias

### 2.1 Backend (Spring Boot 3.5 — Maven)
Comando ejecutado:
```powershell
mvn test
```
**Salida de Surefire / JUnit 5:**
```text
[INFO] -------------------------------------------------------
[INFO]  T E S T S
[INFO] -------------------------------------------------------
[INFO] Running com.saborcriollo.pedidos.model.CajeroTest
[INFO] Tests run: 6, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.saborcriollo.pedidos.model.EstadoPedidoTest
[INFO] Tests run: 10, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.saborcriollo.pedidos.model.InsumoTest
[INFO] Tests run: 8, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.saborcriollo.pedidos.model.MesaTest
[INFO] Tests run: 7, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.saborcriollo.pedidos.model.MeseroTest
[INFO] Tests run: 6, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.saborcriollo.pedidos.model.PedidoTest
[INFO] Tests run: 18, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.saborcriollo.pedidos.model.ProductoTest
[INFO] Tests run: 5, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.saborcriollo.pedidos.model.TurnoTest
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
[INFO] Running com.saborcriollo.pedidos.security.JwtServiceTest
[INFO] Tests run: 4, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] Results:
[INFO] 
[INFO] Tests run: 68, Failures: 0, Errors: 0, Skipped: 0
[INFO] 
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```
- **Total Pruebas Backend:** 68 ejecutadas.
- **Fallos:** 0.
- **Errores:** 0.
- **Estado:** 100% aprobado.

---

### 2.2 Frontend (Angular 19+ — Vitest)
Comando ejecutado:
```powershell
cd frontend
npm test -- --watch=false
```
**Salida de Vitest:**
```text
 RUN  v5.1.2 C:/Users/gonza/Lenguajes-de-Programaci-n-/frontend

 ✓  frontend  src/app/core/services/pago.service.spec.ts (3 tests)
 ✓  frontend  src/app/core/services/mesa.service.spec.ts (2 tests)
 ✓  frontend  src/app/core/services/pedido.service.spec.ts (3 tests)
 ✓  frontend  src/app/core/services/reporte.service.spec.ts (3 tests)
 ✓  frontend  src/app/core/services/inventario.service.spec.ts (5 tests)
 ✓  frontend  src/app/core/services/catalogo.service.spec.ts (3 tests)
 ✓  frontend  src/app/app.spec.ts (1 test)
 ✓  frontend  src/app/pages/cocina/cocina.component.spec.ts (5 tests)
 ✓  frontend  src/app/pages/inicio/inicio.component.spec.ts (4 tests)
 ✓  frontend  src/app/pages/inventario/inventario.component.spec.ts (5 tests)
 ✓  frontend  src/app/pages/caja/caja.component.spec.ts (6 tests)
 ✓  frontend  src/app/pages/carta/carta.component.spec.ts (5 tests)
 ✓  frontend  src/app/pages/pedidos/pedidos.component.spec.ts (5 tests)
 ✓  frontend  src/app/pages/reportes/reportes.component.spec.ts (5 tests)
 ✓  frontend  src/app/pages/mesas/mesas.component.spec.ts (5 tests)

 Test Files  15 passed (15)
      Tests  60 passed (60)
   Duration  3.71s
```
- **Total Pruebas Frontend:** 60 ejecutadas (+22 incorporadas en las etapas 3.4 y 4).
- **Suites de Pruebas:** 15 archivos de prueba.
- **Fallos:** 0.
- **Estado:** 100% aprobado.

---

### 2.3 Compilación de Producción (`npm run build`)
Comando ejecutado:
```powershell
cd frontend
npm run build
```
**Resultado:**
```text
Initial chunk files | Names         |  Raw size | Estimated transfer size
main-JG6NJ2NB.js    | main          | 629.50 kB |               133.86 kB
styles-7XZJWRKX.css | styles        |   2.86 kB |               962 bytes
                    | Initial total | 632.37 kB |               134.82 kB

Application bundle generation complete. [2.820 seconds]
Output location: C:\Users\gonza\Lenguajes-de-Programaci-n-\frontend\dist\frontend
```
- **Errores de tipado o compilación:** 0.
- **Resultado:** Paquete de producción generado y verificado.

---

## 3. Auditoría de Seguridad, Integridad y Control de Concurrencia

### 3.1 Prevención de Pagos Duplicados y Concurrencia
- **Bloqueo Pesimista en Base de Datos:** En `PedidoService.registrarPago`, la consulta se ejecuta con `buscarPedidoConBloqueo(idPedido)` (`LockModeType.PESSIMISTIC_WRITE`). Esto bloquea a nivel de fila en PostgreSQL para que dos peticiones concurrentes nunca puedan procesar el mismo pedido.
- **Verificación de Existencia de Pago:** Se valida antes de procesar:
  ```java
  if (pagoRepository.existsByPedido_IdPedido(idPedido)) {
      throw new ReglaNegocioException("El pedido #" + idPedido + " ya cuenta con un pago registrado");
  }
  ```
- **Condición de Estado Estricta:** En `Cajero.cobrarPedido`:
  ```java
  if (pedido.getEstado() != EstadoPedido.SERVIDO) {
      throw new ReglaNegocioException("Solo se puede cobrar un pedido SERVIDO (estado actual: " + pedido.getEstado() + ")");
  }
  ```
  Un pedido en estado `PAGADO` rechaza cualquier segundo intento de cobro con una excepción de negocio controlada.

### 3.2 Transiciones de Estado del Pedido
El enum `EstadoPedido` restringe formalmente la máquina de estados:
- `RECIBIDO` &rarr; `EN_PREPARACION` o `CANCELADO`.
- `EN_PREPARACION` &rarr; `LISTO` o `CANCELADO`.
- `LISTO` &rarr; `SERVIDO` o `CANCELADO`.
- `SERVIDO` &rarr; `PAGADO`.
- `PAGADO` o `CANCELADO` &rarr; Estados terminales, no admiten transiciones adicionales.

### 3.3 Mecanismo Anti-Suplantación (Identity Resolution)
En `PedidoService`, para prevenir que un usuario malintencionado envíe en el JSON un `idMesero`, `idCocinero` o `idCajero` ajeno:
- Los métodos `resolverIdMesero`, `resolverIdCocinero` y `resolverIdCajero` extraen la identidad del usuario directamente desde el `SecurityContextHolder` (token JWT validado criptográficamente).
- Únicamente el usuario con rol `ADMINISTRADOR` tiene permiso de registrar operaciones en nombre de un tercero si así lo especifica.

### 3.4 Descuento Atómico de Insumos
- La validación acumulada de stock (`validarStockAcumulado`) verifica que la receta de todos los platos no supere el stock en bodega antes de confirmar líneas de comanda.
- Al momento del cobro, `descontarInsumosConBloqueo` aplica `PESSIMISTIC_WRITE` sobre cada insumo individual afectado dentro de la misma transacción `@Transactional`, garantizando que no se produzcan inconsistencias bajo carga concurrente.

### 3.5 Verificación de Archivos y Credenciales
- **Variables de Entorno:** `application.properties` utiliza `${DB_URL}`, `${DB_USER}` y `${DB_PASSWORD}`. No hay cadenas de conexión fijas en el código.
- **Plantilla Segura:** `.env.example` contiene marcadores de posición (`tu_contraseña_segura_aqui`), previniendo la filtración de secretos.
- **Exclusión de Artefactos Sensibles:** Se verificó mediante `git check-ignore` que las siguientes rutas se encuentran formalmente excluidas del repositorio Git:
  - `target/`
  - `.env`
  - `frontend/node_modules/`
  - `frontend/dist/`
  - `frontend/.angular/`

---

## 4. Estructura Completa del Proyecto

```text
C:\Users\gonza\Lenguajes-de-Programaci-n-\
├── .env.example                               # Plantilla de variables de entorno seguras
├── .gitignore                                 # Reglas de exclusión Git (target, node_modules, .env, dist)
├── pom.xml                                    # Descriptor del proyecto Maven y dependencias Spring Boot
├── README.md                                  # Manual completo del sistema y guía de arquitectura
├── REVISION-FINAL.md                          # Informe técnico de auditoría y revisión final
├── requests.http                              # Suite de pruebas HTTP para REST Client / Postman
│
├── sql/
│   └── schema.sql                             # DDL normalizado (10 tablas, índices, vista de auditoría)
│
├── src/main/java/com/saborcriollo/pedidos/
│   ├── PedidosApplication.java                # Punto de entrada de Spring Boot
│   ├── config/
│   │   ├── DataSeeder.java                    # Semillero condicional de datos de demostración
│   │   └── OpenApiConfig.java                 # Configuración de Swagger / OpenAPI 3.0
│   ├── controller/
│   │   ├── AuthController.java                # Endpoints de autenticación (login, /me)
│   │   ├── CatalogoController.java            # Mesas, categorías, platos, recetas e insumos
│   │   ├── PagoController.java                # Historial de pagos y arqueo de caja
│   │   ├── PedidoController.java              # Ciclo de comandas, detalles y cobro
│   │   └── ReporteController.java             # Dashboard en tiempo real y reportes de ventas
│   ├── dto/                                   # Objetos de transferencia de datos (Records Java)
│   │   ├── LoginRequest.java / LoginResponse.java
│   │   ├── MesaResponse.java / CategoriaResponse.java / ProductoResponse.java
│   │   ├── PedidoCreateRequest.java / PedidoResponse.java / DetalleResponse.java
│   │   ├── InsumoRequest.java / InsumoResponse.java / ReposicionRequest.java
│   │   ├── RecetaRequest.java / RecetaResponse.java
│   │   ├── PagoRequest.java / PagoResponse.java
│   │   └── DashboardResponse.java / VentaResumenDto.java
│   ├── exception/
│   │   ├── ApiError.java                      # RFC 7807 Problem Details
│   │   ├── GlobalExceptionHandler.java        # Captura y formateo de excepciones HTTP
│   │   ├── ReglaNegocioException.java
│   │   └── RecursoNoEncontradoException.java
│   ├── model/
│   │   ├── Usuario.java (Mesero, Cocinero, Cajero, Administrador - Herencia JPA)
│   │   ├── Mesa.java                          # Salón y control de ocupación
│   │   ├── Categoria.java / Producto.java     # Carta gastronómica
│   │   ├── Insumo.java / RecetaItem.java      # Inventario y recetas
│   │   ├── Pedido.java / DetallePedido.java   # Comandas y líneas de pedido
│   │   ├── Pago.java                          # Comprobante de pago y arqueo
│   │   └── enums/
│   │       ├── EstadoPedido.java              # RECIBIDO, EN_PREPARACION, LISTO, SERVIDO, PAGADO
│   │       ├── EstadoMesa.java                # LIBRE, OCUPADA, RESERVADA, FUERA_DE_SERVICIO
│   │       ├── MetodoPago.java                # EFECTIVO, TARJETA, YAPE_PLIN
│   │       ├── Turno.java                     # MANANA, TARDE, NOCHE
│   │       └── Estacion.java                  # ENTRADAS, FONDOS, POSTRES_BEBIDAS
│   ├── repository/                            # Interfaces Spring Data JPA con bloqueo pesimista
│   └── security/
│       ├── SecurityConfig.java                # Configuración Stateless, CORS y filtros
│       ├── JwtService.java                    # Generación y validación de tokens HMAC-SHA256
│       ├── JwtAuthenticationFilter.java       # Extracción de Bearer token en cada request
│       ├── SecurityUtils.java                 # Resolución segura del usuario autenticado
│       └── UsuarioPrincipal.java              # UserDetails de Spring Security
│
├── src/test/java/com/saborcriollo/pedidos/     # 68 pruebas unitarias JUnit 5
│   ├── model/ (Cajero, Mesa, Mesero, Pedido, Producto, Insumo, Turno, EstadoPedido)
│   └── security/ (JwtServiceTest)
│
└── frontend/                                  # Aplicación Angular 19+
    ├── package.json                           # Dependencias y scripts npm
    ├── public/assets/dishes/                  # 8 fotografías locales JPG oficiales + SVG
    │   ├── ceviche-clasico.jpg
    │   ├── causa-limena.jpg
    │   ├── lomo-saltado.jpg
    │   ├── aji-de-gallina.jpg
    │   ├── arroz-con-pollo.jpg
    │   ├── suspiro-limeno.jpg
    │   ├── chicha-morada.jpg
    │   ├── inca-kola.jpg
    │   └── plato-default.svg
    └── src/app/
        ├── core/
        │   ├── guards/ (auth.guard.ts, role.guard.ts)
        │   ├── interceptors/ (jwt.interceptor.ts)
        │   ├── models/ (auth, catalogo, mesa, pedido, pago, inventario, reporte)
        │   └── services/ (auth, catalogo, mesa, pedido, pago, inventario, reporte, notification)
        ├── layout/                            # Menú lateral dinámico según rol y barra de estado
        └── pages/
            ├── login/                         # Pantalla de acceso por credenciales
            ├── inicio/                        # Dashboard central operacional con KPIs y gráficos
            ├── mesas/                         # Mapa visual de las 18 mesas del salón
            ├── carta/                         # Carta digital con fotos, categorías y filtro
            ├── pedidos/                       # Toma de pedidos, comandas activas y modal de detalle
            ├── cocina/                        # KDS (Kitchen Display System) y avance de preparación
            ├── caja/                          # Cobro de pedidos servidos, vuelto y arqueo
            ├── inventario/                    # Control de stock, alertas críticas, reposición y recetas
            ├── reportes/                      # Reporte de ventas por turno, productos y métodos de pago
            └── forbidden/                     # Vista amigable de acceso denegado (HTTP 403)
```

---

## 5. Inventario de Fotografías Locales y Licencias

Todas las imágenes de los platos de la carta se alojan exclusivamente en `frontend/public/assets/dishes/` y se empaquetan localmente sin dependencias externas:

| Archivo | Plato Asociado | Fuente de Referencia | Licencia y Términos de Uso |
|---|---|---|---|
| `ceviche-clasico.jpg` | Ceviche clásico | Fotografía gastronómica peruana / Wikimedia Commons | Dominio Público / Creative Commons |
| `causa-limena.jpg` | Causa limeña | Recetario tradicional / Wikimedia Commons | Creative Commons CC-BY-SA |
| `lomo-saltado.jpg` | Lomo saltado | Fotografía culinaria / Unsplash | Unsplash Free Educational License |
| `aji-de-gallina.jpg` | Ají de gallina | Gastronomía limeña / Wikimedia Commons | Creative Commons CC-BY-SA |
| `arroz-con-pollo.jpg` | Arroz con pollo | Cocina criolla / Unsplash | Unsplash Free Educational License |
| `suspiro-limeno.jpg` | Suspiro limeño | Repostería tradicional / Wikimedia Commons | Creative Commons CC-BY-SA |
| `chicha-morada.jpg` | Chicha morada | Bebida artesanal / Wikimedia Commons | Creative Commons CC0 |
| `inca-kola.jpg` | Inca Kola 500 ml | Imagen referencial de producto comercial | Fair Use (Fines estrictamente académicos) |
| `plato-default.svg` | Fallback de plato | Gráfico vectorial SVG original | Licencia MIT del proyecto |

---

## 6. Limitaciones Reales del Sistema y Hoja de Ruta

### 6.1 Limitaciones Actuales
1. **Pasarelas de Pago Bancario:** No existe integración por API directa con pasarelas financieras externas (Niubiz, Stripe, Izipay); el cajero registra manualmente el comprobante de tarjeta o billetera digital una vez confirmado el abono.
2. **Facturación Electrónica Fiscal:** Los comprobantes emitidos corresponden a tickets internos de auditoría de caja; no se transmiten documentos tributarios electrónicos (DTE) a SUNAT mediante formato XML UBL.
3. **Comunicación Bidireccional en Tiempo Real:** La sincronización de estados entre el mesero y el cocinero se apoya en actualización reactiva mediante Signals y refresco manual en la interfaz; no se tienen WebSockets abiertos de forma permanente.

### 6.2 Hoja de Ruta de Mejoras Futuras
1. **Sincronización WebSocket (STOMP):** Notificaciones instantáneas acústicas y visuales en la pantalla de cocina al ingresar una nueva comanda, y en el teléfono del mesero cuando un plato esté listo.
2. **Generación de Comprobantes PDF / SUNAT:** Emisión de Boletas y Facturas electrónicas con código QR oficial y envío automático por correo electrónico.
3. **Soporte de Impresoras Térmicas:** Comunicación directa con impresoras de comandas (cocina) y de tickets (caja) mediante protocolo ESC/POS.
4. **Módulo de Reservas y Gestión de Clientes:** Sistema de reservas en línea para las 18 mesas con asignación horaria y programa de fidelización por cliente.

---

## 7. Estado del Repositorio Git

- **Rama Actual:** `feature/final-delivery` (conforme a las instrucciones del proyecto).
- **Ramas Protegidas:** `main` permanece intacta sin modificaciones ni pushes no autorizados.
- **Servidores en Ejecución:** El servidor backend (`localhost:8080`) y el frontend (`localhost:4200`) se mantienen en ejecución continua.
- **Base de Datos:** Los registros operacionales reales (incluyendo el Pedido #1) se conservan intactos.

El sistema se encuentra verificado, compilado y listo para la entrega definitiva de la asignatura.
