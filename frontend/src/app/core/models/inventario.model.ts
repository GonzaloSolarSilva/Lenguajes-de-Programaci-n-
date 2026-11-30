export interface InsumoResponse {
  idInsumo: number;
  nombre: string;
  unidadMedida: string;
  stockActual: number;
  stockMinimo: number;
  bajoMinimo: boolean;
}

export interface InsumoRequest {
  nombre: string;
  unidadMedida: string;
  stockActual: number;
  stockMinimo: number;
}

export interface InsumoUpdateRequest {
  nombre: string;
  unidadMedida: string;
  stockMinimo: number;
}

export interface ReposicionRequest {
  cantidad: number;
}

export interface RecetaResponse {
  idProducto: number;
  nombreProducto: string;
  idInsumo: number;
  nombreInsumo: string;
  unidadMedida: string;
  cantidad: number;
}

export interface RecetaRequest {
  idInsumo: number;
  cantidad: number;
}
