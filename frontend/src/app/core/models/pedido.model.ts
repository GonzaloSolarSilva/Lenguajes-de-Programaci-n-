export type EstadoPedido =
  | 'RECIBIDO'
  | 'EN_PREPARACION'
  | 'LISTO'
  | 'SERVIDO'
  | 'PAGADO'
  | 'CANCELADO';

export type Turno = 'MANANA' | 'TARDE' | 'NOCHE';

export interface DetalleRequest {
  idProducto: number;
  cantidad: number;
  observacion?: string | null;
}

export interface DetalleUpdateRequest {
  cantidad: number;
  observacion?: string | null;
}

export interface DetalleResponse {
  idDetalle: number;
  producto: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  observacion: string | null;
}

export interface PedidoCreateRequest {
  idMesa: number;
  idMesero: number;
  idCliente?: number | null;
}

export interface PedidoResponse {
  idPedido: number;
  numeroMesa: number;
  mesero: string;
  cliente: string | null;
  fechaHora: string;
  estado: EstadoPedido;
  turno: Turno;
  total: number;
  detalles: DetalleResponse[];
}

export interface EstadoRequest {
  estado: EstadoPedido;
}

export interface AvanceRequest {
  idCocinero?: number;
}
