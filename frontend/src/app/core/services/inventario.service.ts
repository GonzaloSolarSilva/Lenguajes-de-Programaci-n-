import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  InsumoRequest,
  InsumoResponse,
  InsumoUpdateRequest,
  RecetaResponse,
  ReposicionRequest
} from '../models/inventario.model';

@Injectable({
  providedIn: 'root'
})
export class InventarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/insumos`;
  private readonly productosUrl = `${environment.apiUrl}/productos`;

  /**
   * Consulta el catálogo completo de insumos de cocina y bar.
   */
  getInsumos(): Observable<InsumoResponse[]> {
    return this.http.get<InsumoResponse[]>(this.baseUrl);
  }

  /**
   * Consulta únicamente los insumos que se encuentran por debajo del stock mínimo.
   */
  getAlertas(): Observable<InsumoResponse[]> {
    return this.http.get<InsumoResponse[]>(`${this.baseUrl}/alertas`);
  }

  /**
   * Consulta un insumo específico por su identificador.
   */
  getInsumo(id: number): Observable<InsumoResponse> {
    return this.http.get<InsumoResponse>(`${this.baseUrl}/${id}`);
  }

  /**
   * Registra una reposición de stock sumando cantidad al inventario actual.
   */
  reponerStock(idInsumo: number, cantidad: number): Observable<InsumoResponse> {
    const payload: ReposicionRequest = { cantidad };
    return this.http.post<InsumoResponse>(`${this.baseUrl}/${idInsumo}/reposicion`, payload);
  }

  /**
   * Consulta la receta (lista de insumos e ingredientes) de un plato.
   */
  getRecetaPorProducto(idProducto: number): Observable<RecetaResponse[]> {
    return this.http.get<RecetaResponse[]>(`${this.productosUrl}/${idProducto}/receta`);
  }

  /**
   * Registra un nuevo insumo en el inventario.
   */
  crearInsumo(request: InsumoRequest): Observable<InsumoResponse> {
    return this.http.post<InsumoResponse>(this.baseUrl, request);
  }

  /**
   * Actualiza el nombre, unidad o stock mínimo de un insumo.
   */
  editarInsumo(id: number, request: InsumoUpdateRequest): Observable<InsumoResponse> {
    return this.http.put<InsumoResponse>(`${this.baseUrl}/${id}`, request);
  }
}
