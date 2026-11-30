/**
 * Configuración de entorno de Producción para Sabor Criollo (Vercel).
 * Permite conectar al backend Spring Boot desplegado en Render.
 * Soporta configuración estática o inyección dinámica mediante window.__API_URL__.
 */
export const environment = {
  production: true,
  apiUrl:
    (typeof window !== 'undefined' && (window as any).__API_URL__) ||
    'https://sabor-criollo-backend.onrender.com/api'
};
