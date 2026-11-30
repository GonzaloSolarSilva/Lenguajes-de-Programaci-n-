import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MetodoPago, PagoRequest, PagoResponse } from '../models/pago.model';

@Injectable({
  providedIn: 'root'
})
export class PagoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/pagos`;
  private readonly pedidosUrl = `${environment.apiUrl}/pedidos`;

  /**
   * Consulta el historial de pagos registrados con filtros opcionales.
   */
  getPagos(idCajero?: number, metodoPago?: MetodoPago): Observable<PagoResponse[]> {
    let params = new HttpParams();
    if (idCajero) {
      params = params.set('idCajero', idCajero.toString());
    }
    if (metodoPago) {
      params = params.set('metodoPago', metodoPago);
    }
    return this.http.get<PagoResponse[]>(this.baseUrl, { params });
  }

  /**
   * Consulta un comprobante de pago por su ID.
   */
  getPago(id: number): Observable<PagoResponse> {
    return this.http.get<PagoResponse>(`${this.baseUrl}/${id}`);
  }

  /**
   * Registra el cobro de un pedido en estado SERVIDO.
   */
  registrarPago(idPedido: number, request: PagoRequest): Observable<PagoResponse> {
    return this.http.post<PagoResponse>(`${this.pedidosUrl}/${idPedido}/pago`, request);
  }
}
