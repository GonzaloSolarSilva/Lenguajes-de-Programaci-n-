# MANUAL DE DESPLIEGUE EN LA NUBE — SABOR CRIOLLO

Guía técnica paso a paso para publicar el sistema gastronómico **Sabor Criollo** en Internet sin costo, empleando servicios gratuitos en la nube:
- **Base de Datos:** PostgreSQL en la nube mediante **Supabase** (Free Tier).
- **Backend:** Spring Boot 3.5 empaquetado en contenedor Docker desplegado en **Render** (Web Service Free Tier).
- **Frontend:** Aplicación Angular 19+ alojada en **Vercel** (Hobby Plan).

---

## 1. Arquitectura de Despliegue en la Nube

```
  ┌─────────────────────────────────┐           ┌─────────────────────────────────┐
  │         VERCEL (Frontend)       │           │        RENDER (Backend)         │
  │   https://sabor-criollo.app     │           │   https://sabor-backend.onrender│
  │   - Angular 19+ Standalone      │  HTTPS    │   - Spring Boot 3.5 en Docker   │
  │   - SPA Routing (vercel.json)   │ ────────> │   - JRE 17 Slim + JVM Cgroups   │
  │   - Fotografías locales JPG     │           │   - Puerto dinámico $PORT       │
  │   - JWT Interceptor             │           │   - CORS estricto               │
  └─────────────────────────────────┘           └────────────────┬────────────────┘
                                                                 │ JDBC / SSL
                                                                 │ (Puerto 5432)
                                                                 ▼
                                                ┌─────────────────────────────────┐
                                                │       SUPABASE (Database)       │
                                                │   PostgreSQL 15+ en AWS Cloud   │
                                                │   - 10 tablas relacionales      │
                                                │   - Pooler transaccional        │
                                                │   - Bloqueo pesimista           │
                                                └─────────────────────────────────┘
```

---

## 2. Requisitos Previos

1. Cuenta activa en **GitHub** con acceso al repositorio del proyecto.
2. Cuenta gratuita en **Supabase** ([supabase.com](https://supabase.com)).
3. Cuenta gratuita en **Render** ([render.com](https://render.com)).
4. Cuenta gratuita en **Vercel** ([vercel.com](https://vercel.com)).

---

## 3. Paso 1: Configuración de la Base de Datos en Supabase

1. Inicia sesión en Supabase y crea un nuevo proyecto (por ejemplo `sabor-criollo-db`).
2. Guarda de inmediato la **contraseña del usuario de base de datos** (Database Password).
3. Dirígete a la sección **SQL Editor** en el panel izquierdo.
4. Abre el archivo `sql/schema.sql` del repositorio, copia todo su contenido, pégalo en el editor y presiona **Run**.
   - Esto creará las 10 tablas relacionales, índices optimizados y la vista de auditoría.
5. Obtén la cadena de conexión JDBC:
   - Haz clic en **Connect** (arriba a la derecha del dashboard de Supabase).
   - Selecciona **Connection String** &rarr; pestaña **URI** o **JDBC**.
   - Se recomienda utilizar el **Session Pooler** (puerto `5432`) o conexión directa:
     ```text
     jdbc:postgresql://aws-0-us-east-1.pooler.supabase.com:5432/postgres?sslmode=require
     ```
   - El usuario habitualmente tiene la forma: `postgres.<PROJECT_REF>`.

---

## 4. Paso 2: Despliegue del Backend en Render

Render compilará y ejecutará el backend automáticamente a partir del `Dockerfile` multietapa sin necesidad de configurar Java ni Maven en tu computadora.

1. Inicia sesión en [Render](https://dashboard.render.com).
2. Haz clic en **New +** y selecciona **Web Service**.
3. Conecta tu cuenta de GitHub y selecciona el repositorio de `Sabor Criollo`.
4. En la configuración del servicio:
   - **Name:** `sabor-criollo-backend` (o el nombre de tu preferencia).
   - **Region:** Selecciona la más cercana a tu base de datos de Supabase (ej. `Ohio (US East)` o `Oregon (US West)`).
   - **Branch:** `feature/final-delivery` (o la rama que vayas a publicar).
   - **Runtime:** Selecciona **Docker**.
   - **Instance Type:** **Free** (0.1 CPU, 512 MB RAM).
5. Configuración de **Environment Variables** en Render:
   Haz clic en **Add Environment Variable** e ingresa una por una:

   | Clave (Key) | Valor (Value) | Explicación |
   |---|---|---|
   | `DB_URL` | `jdbc:postgresql://<HOST_SUPABASE>:5432/postgres?sslmode=require` | URL JDBC de Supabase |
   | `DB_USER` | `postgres.<PROJECT_REF>` | Usuario de base de datos |
   | `DB_PASSWORD` | `<TU_CONTRASENA_SUPABASE>` | Contraseña segura de Supabase |
   | `JWT_SECRET` | *(Cadena aleatoria de al menos 32 caracteres)* | Clave para firma de tokens JWT |
   | `JWT_EXPIRATION_MS` | `86400000` | 24 horas de validez de sesión |
   | `SPRING_PROFILES_ACTIVE` | `prod` | Activa el perfil de producción |
   | `CORS_ALLOWED_ORIGINS` | `http://localhost:4200` *(se actualizará luego con Vercel)* | Orígenes autorizados |
   | `APP_SEED_ENABLED` | `false` | Desactiva sobreescritura de datos |

6. Haz clic en **Deploy Web Service**.
7. Monitoreo del despliegue:
   - Render ejecutará la etapa `builder` con Maven y luego generará la imagen JRE 17 Slim.
   - En la consola de logs observarás `HikariPool-1 - Start completed` y `Started PedidosApplication in X seconds`.
8. Copia la URL pública que Render le asigna a tu servicio (ejemplo: `https://sabor-criollo-backend.onrender.com`).
9. Prueba el backend en tu navegador:
   - Swagger UI: `https://sabor-criollo-backend.onrender.com/swagger-ui.html`
   - Catálogo público: `https://sabor-criollo-backend.onrender.com/api/productos?soloDisponibles=true`

---

## 5. Paso 3: Configuración y Despliegue del Frontend en Vercel

### 5.1 Vincular la URL del Backend en Angular
En `frontend/src/environments/environment.ts`, asegúrate de que `apiUrl` apunte a tu servicio en Render:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://sabor-criollo-backend.onrender.com/api'
};
```

### 5.2 Publicar en Vercel
1. Inicia sesión en [Vercel](https://vercel.com) con tu cuenta de GitHub.
2. Haz clic en **Add New...** &rarr; **Project**.
3. Importa el repositorio de `Sabor Criollo`.
4. En la pantalla **Configure Project**:
   - **Project Name:** `sabor-criollo`
   - **Framework Preset:** Selecciona **Angular** (o déjalo en auto-detect).
   - **Root Directory:** Haz clic en **Edit** y selecciona la carpeta **`frontend`**. *(¡Muy importante!)*
   - **Build and Output Settings:**
     - Build Command: `npm run build`
     - Output Directory: `dist/frontend/browser`
     - Install Command: `npm install`
5. Haz clic en **Deploy**.
6. Vercel compilará la aplicación y aplicará las reglas del archivo `frontend/vercel.json`, garantizando que todas las rutas (`/mesas`, `/carta`, `/pedidos`, `/cocina`, `/caja`, `/inventario`, `/reportes`) se redirijan a `/index.html` sin generar errores 404 al recargar la página.
7. Copia la URL pública generada por Vercel (ejemplo: `https://sabor-criollo.vercel.app`).

---

## 6. Paso 4: Actualización de CORS en Render

Una vez que tengas la URL final de Vercel:

1. Regresa al dashboard de **Render** &rarr; selecciona tu servicio `sabor-criollo-backend`.
2. Ve a la pestaña **Environment**.
3. Modifica la variable `CORS_ALLOWED_ORIGINS`:
   ```text
   https://sabor-criollo.vercel.app,http://localhost:4200
   ```
   *(Permite tanto el dominio oficial de Vercel como las pruebas locales).*
4. Guarda los cambios. Render reiniciará el servicio en pocos segundos aplicando el nuevo filtro CORS.

---

## 7. Mecanismo Seguro para la Evaluación del Docente

Para evaluar el sistema en línea de forma segura sin exponer credenciales administrativas al público:

1. **Protección en la Interfaz Web:**
   - La pantalla de inicio de sesión (`/login`) no autocompleta contraseñas en ningún rol.
   - Las estaciones operativas de demostración (`mesero1`, `cocinero1`, `cajero1`) solo prellenan el nombre de usuario como ayuda visual.
   - La cuenta `admin` no cuenta con botón de autocompletado público, exigiendo el ingreso manual del usuario y clave.

2. **Entrega de Credenciales al Docente:**
   En la entrega formal de la tarea universitaria (vía Blackboard / Canvas / correo institucional), se facilitará al profesor la siguiente tabla de accesos:

   | Estación de Trabajo | Usuario | Rol Evaluado | Funcionalidades para Probar |
   |---|---|---|---|
   | **Salón / Atención** | `mesero1` | Mesero | Mapa de 18 mesas, apertura de comanda, selección de platos, servido. |
   | **Cocina (KDS)** | `cocinero1` | Cocinero | Panel de preparación por estación, avance de comanda, consulta de recetas e inventario. |
   | **Caja y Cobro** | `cajero1` | Cajero | Cobro de pedidos servidos, métodos de pago (Efectivo/Tarjeta/Yape), liberación de mesa y arqueo. |
   | **Gestión Gerencial** | `admin` | Administrador | Dashboard con indicadores en vivo, alertas de stock, reposición en bodega y reportes de ventas por turno. |

   *Nota de seguridad:* La contraseña de evaluación asignada para la entrega académica se comunicará en privado dentro del documento de entrega de la plataforma universitaria.

---

## 8. Verificaciones Post-Despliegue (Checklist de Validación)

- [ ] Ingresar a la URL de Vercel (`https://sabor-criollo.vercel.app`) y verificar carga inmediata del login con diseño terracota y logotipo.
- [ ] Iniciar sesión como `mesero1` y abrir un pedido en una mesa libre (comprobar que la mesa pase a `OCUPADA`).
- [ ] Iniciar sesión como `cocinero1` y avanzar la comanda a `EN_PREPARACION` y luego a `LISTO`.
- [ ] Iniciar sesión como `cajero1`, procesar el cobro con tarjeta o yape, y verificar que la mesa quede automáticamente `LIBRE`.
- [ ] Iniciar sesión como `admin` y verificar en el Dashboard el incremento de facturación y el descuento de insumos en inventario.
- [ ] Recargar la página (F5) en la ruta `/inventario` y `/reportes` para confirmar que Vercel no arroje error 404.
- [ ] Abrir las herramientas de desarrollador (F12 &rarr; Network) y verificar que las peticiones viajen hacia el backend de Render con cabecera `Authorization: Bearer <token>`.
