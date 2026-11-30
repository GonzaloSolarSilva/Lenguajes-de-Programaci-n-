export type MetodoPago = 'EFECTIVO' | 'TARJETA' | 'YAPE_PLIN';

export interface PagoRequest {
  idCajero: number;
  metodoPago: MetodoPago;
}

export interface PagoResponse {
  idPago: number;
  idPedido: number;
  idCajero: number | null;
  cajero: string | null;
  metodoPago: MetodoPago;
  monto: number;
  fechaHora: string;
}
