import { Turno } from './pedido.model';

export interface VentaResumenDto {
  turno: Turno;
  producto: string;
  unidadesVendidas: number;
  montoVendido: number;
}

export interface DashboardResponse {
  mesasTotales: number;
  mesasOcupadas: number;
  mesasLibres: number;
  pedidosActivos: number;
  pedidosEnCocina: number;
  pedidosListos: number;
  ventasHoyCantidad: number;
  ventasHoyMonto: number;
  insumosBajoMinimo: number;
}

export interface VentasFiltro {
  desde: string; // ISO: YYYY-MM-DD
  hasta: string; // ISO: YYYY-MM-DD
}
