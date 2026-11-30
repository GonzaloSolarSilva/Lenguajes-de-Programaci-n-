export type Estacion = 'ENTRADAS' | 'FONDOS' | 'POSTRES_BEBIDAS' | string;

export interface CategoriaResponse {
  idCategoria: number;
  nombre: string;
}

export interface ProductoResponse {
  idProducto: number;
  nombre: string;
  descripcion: string;
  precio: number;
  estacion: Estacion;
  idCategoria: number;
  categoria: string;
  disponible: boolean;
}
