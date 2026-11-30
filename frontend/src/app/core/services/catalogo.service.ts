import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CategoriaResponse, ProductoResponse } from '../models/catalogo.model';

@Injectable({
  providedIn: 'root'
})
export class CatalogoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  /**
   * Consulta el catálogo de productos con opción de filtrar solo disponibles.
   */
  getProductos(soloDisponibles: boolean = false): Observable<ProductoResponse[]> {
    const params = new HttpParams().set('soloDisponibles', soloDisponibles.toString());
    return this.http.get<ProductoResponse[]>(`${this.apiUrl}/productos`, { params });
  }

  /**
   * Consulta las categorías registradas.
   */
  getCategorias(): Observable<CategoriaResponse[]> {
    return this.http.get<CategoriaResponse[]>(`${this.apiUrl}/categorias`);
  }

  /**
   * Consulta productos pertenecientes a una categoría específica.
   */
  getProductosPorCategoria(idCategoria: number, soloDisponibles: boolean = false): Observable<ProductoResponse[]> {
    const params = new HttpParams().set('soloDisponibles', soloDisponibles.toString());
    return this.http.get<ProductoResponse[]>(`${this.apiUrl}/productos/categoria/${idCategoria}`, { params });
  }

  /**
   * Retorna la ruta del recurso fotográfico local autorizado según el nombre del plato.
   * Utiliza las fotografías JPG oficiales y mantiene plato-default.svg como fallback.
   */
  getDishImage(productoOrName: ProductoResponse | string | null | undefined): string {
    if (!productoOrName) {
      return 'assets/dishes/plato-default.svg';
    }

    const name = typeof productoOrName === 'string' ? productoOrName : (productoOrName.nombre || '');
    const normalized = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    if (normalized.includes('ceviche')) {
      return 'assets/dishes/ceviche-clasico.jpg';
    }
    if (normalized.includes('causa')) {
      return 'assets/dishes/causa-limena.jpg';
    }
    if (normalized.includes('lomo')) {
      return 'assets/dishes/lomo-saltado.jpg';
    }
    if (normalized.includes('aji') || normalized.includes('gallina')) {
      return 'assets/dishes/aji-de-gallina.jpg';
    }
    if (normalized.includes('arroz') && normalized.includes('pollo')) {
      return 'assets/dishes/arroz-con-pollo.jpg';
    }
    if (normalized.includes('suspiro')) {
      return 'assets/dishes/suspiro-limeno.jpg';
    }
    if (normalized.includes('chicha')) {
      return 'assets/dishes/chicha-morada.jpg';
    }
    if (normalized.includes('inca') || normalized.includes('kola')) {
      return 'assets/dishes/inca-kola.jpg';
    }

    return 'assets/dishes/plato-default.svg';
  }
}
