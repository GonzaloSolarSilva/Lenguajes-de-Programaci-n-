/**
 * Contratos y DTOs reales para la autenticación y perfiles de usuario
 * alineados exactamente con el backend Spring Boot de Sabor Criollo.
 */

export type AppRole = 'ADMINISTRADOR' | 'MESERO' | 'COCINERO' | 'CAJERO';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  tipo: string;
  idUsuario: number;
  username: string;
  nombreCompleto: string;
  rol: AppRole | string;
  turno: string | null;
  estacion: string | null;
}

export interface UserProfileResponse {
  idUsuario: number;
  username: string;
  nombres: string;
  apellidos: string;
  nombreCompleto: string;
  rol: AppRole | string;
  turno: string | null;
  estacion: string | null;
  activo: boolean;
}

export interface ApiErrorResponse {
  estado: number;
  mensaje: string;
  fecha?: string;
}
