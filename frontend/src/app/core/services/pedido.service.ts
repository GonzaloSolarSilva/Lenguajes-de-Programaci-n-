import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AvanceRequest,
  DetalleRequest,
  DetalleUpdateRequest,
  EstadoPedido,
  EstadoRequest,
  PedidoCreateRequest,
  PedidoResponse
} from '../models/pedido.model';
import { PagoRequest, PagoResponse } from '../models/pago.model';

@Injectable({
  providedIn: 'root'
})
export class PedidoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/pedidos`;

  /**
   * Abre un nuevo pedido para una mesa libre asociando al mesero autenticado.
   */
  crearPedido(request: PedidoCreateRequest): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(this.baseUrl, request);
  }

  /**
   * Consulta el pedido activo de una mesa ocupada.
   */
  getPedidoActivoPorMesa(idMesa: number): Observable<PedidoResponse> {
    return this.http.get<PedidoResponse>(`${this.baseUrl}/mesa/${idMesa}/activo`);
  }

  /**
   * Consulta un pedido por su ID.
   */
  getPedido(id: number): Observable<PedidoResponse> {
    return this.http.get<PedidoResponse>(`${this.baseUrl}/${id}`);
  }

  /**
   * Lista todos los pedidos con filtro opcional por estado.
   */
  listarPedidos(estado?: EstadoPedido): Observable<PedidoResponse[]> {
    let params = new HttpParams();
    if (estado) {
      params = params.set('estado', estado);
    }
    return this.http.get<PedidoResponse[]>(this.baseUrl, { params });
  }

  /**
   * Agrega un producto y cantidad a un pedido activo (en estado RECIBIDO).
   */
  agregarDetalle(idPedido: number, detalle: DetalleRequest): Observable<PedidoResponse> {
    return this.http.post<PedidoResponse>(`${this.baseUrl}/${idPedido}/detalles`, detalle);
  }

  /**
   * Modifica la cantidad y observación de un detalle en el pedido (en estado RECIBIDO).
   */
  modificarDetalle(idPedido: number, idDetalle: number, detalle: DetalleUpdateRequest): Observable<PedidoResponse> {
    return this.http.put<PedidoResponse>(`${this.baseUrl}/${idPedido}/detalles/${idDetalle}`, detalle);
  }

  /**
   * Elimina un producto del pedido (en estado RECIBIDO).
   */
  eliminarDetalle(idPedido: number, idDetalle: number): Observable<PedidoResponse> {
    return this.http.delete<PedidoResponse>(`${this.baseUrl}/${idPedido}/detalles/${idDetalle}`);
  }

  /**
   * Cambia el estado del pedido siguiendo la máquina de estados.
   */
  cambiarEstado(idPedido: number, estado: EstadoPedido): Observable<PedidoResponse> {
    const body: EstadoRequest = { estado };
    return this.http.patch<PedidoResponse>(`${this.baseUrl}/${idPedido}/estado`, body);
  }

  /**
   * Cocina avanza el pedido un paso en el flujo: RECIBIDO -> EN_PREPARACION -> LISTO.
   */
  avanzarPedido(idPedido: number, idCocinero?: number): Observable<PedidoResponse> {
    const body: AvanceRequest = idCocinero ? { idCocinero } : {};
    return this.http.post<PedidoResponse>(`${this.baseUrl}/${idPedido}/avanzar`, body);
  }

  /**
   * Registra el cobro de un pedido en estado SERVIDO, liberando la mesa y descontando stock de insumos.
   */
  registrarPago(idPedido: number, request: PagoRequest): Observable<PagoResponse> {
    return this.http.post<PagoResponse>(`${this.baseUrl}/${idPedido}/pago`, request);
  }
}
