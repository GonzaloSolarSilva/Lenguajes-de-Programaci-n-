import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DashboardResponse, VentaResumenDto } from '../models/reporte.model';

@Injectable({
  providedIn: 'root'
})
export class ReporteService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/reportes`;

  /**
   * Consulta las métricas operacionales consolidadas en tiempo real para el panel de control.
   */
  getDashboard(): Observable<DashboardResponse> {
    return this.http.get<DashboardResponse>(`${this.baseUrl}/dashboard`);
  }

  /**
   * Consulta las ventas de pedidos pagados agrupadas por turno y producto entre dos fechas (YYYY-MM-DD).
   */
  getVentas(desde: string, hasta: string): Observable<VentaResumenDto[]> {
    const params = new HttpParams()
      .set('desde', desde)
      .set('hasta', hasta);
    return this.http.get<VentaResumenDto[]>(`${this.baseUrl}/ventas`, { params });
  }
}
