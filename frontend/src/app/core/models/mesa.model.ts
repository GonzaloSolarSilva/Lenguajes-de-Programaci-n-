export type EstadoMesa = 'LIBRE' | 'OCUPADA';

export interface MesaResponse {
  idMesa: number;
  numero: number;
  capacidad: number;
  estado: EstadoMesa;
}

export interface MesasSummary {
  total: number;
  libres: number;
  ocupadas: number;
}
