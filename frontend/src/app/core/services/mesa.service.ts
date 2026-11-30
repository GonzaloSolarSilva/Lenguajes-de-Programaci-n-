import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MesaResponse } from '../models/mesa.model';

@Injectable({
  providedIn: 'root'
})
export class MesaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/mesas`;

  /**
   * Consulta todas las mesas del restaurante con su estado en tiempo real.
   */
  getMesas(): Observable<MesaResponse[]> {
    return this.http.get<MesaResponse[]>(this.baseUrl);
  }

  /**
   * Consulta una mesa específica por ID.
   */
  getMesa(id: number): Observable<MesaResponse> {
    return this.http.get<MesaResponse>(`${this.baseUrl}/${id}`);
  }
}
