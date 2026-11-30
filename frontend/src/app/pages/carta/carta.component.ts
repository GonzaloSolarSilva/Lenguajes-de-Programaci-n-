import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CatalogoService } from '../../core/services/catalogo.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { CategoriaResponse, ProductoResponse } from '../../core/models/catalogo.model';

@Component({
  selector: 'app-carta',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './carta.component.html',
  styleUrl: './carta.component.css'
})
export class CartaComponent implements OnInit {
  private readonly catalogoService = inject(CatalogoService);
  readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly productos = signal<ProductoResponse[]>([]);
  readonly categorias = signal<CategoriaResponse[]>([]);
  readonly isLoading = signal(false);

  // Filtros
  readonly searchTerm = signal<string>('');
  readonly selectedCategoriaId = signal<number | null>(null);
  readonly soloDisponibles = signal<boolean>(false);

  // Lista filtrada reactiva
  readonly filteredProductos = computed(() => {
    const list = this.productos();
    const query = this.searchTerm().toLowerCase().trim();
    const catId = this.selectedCategoriaId();
    const onlyAvail = this.soloDisponibles();

    return list.filter((p) => {
      // Filtro por disponibilidad
      if (onlyAvail && !p.disponible) {
        return false;
      }
      // Filtro por categoría
      if (catId !== null && p.idCategoria !== catId) {
        return false;
      }
      // Filtro por texto (nombre, descripción, categoría)
      if (query) {
        const matchName = (p.nombre || '').toLowerCase().includes(query);
        const matchDesc = (p.descripcion || '').toLowerCase().includes(query);
        const matchCat = (p.categoria || '').toLowerCase().includes(query);
        return matchName || matchDesc || matchCat;
      }
      return true;
    });
  });

  readonly totalProductos = computed(() => this.productos().length);
  readonly disponiblesCount = computed(() => this.productos().filter((p) => p.disponible).length);
  readonly agotadosCount = computed(() => this.productos().filter((p) => !p.disponible).length);

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.isLoading.set(true);

    // Cargar categorías
    this.catalogoService.getCategorias().subscribe({
      next: (cats) => {
        this.categorias.set(cats);
      },
      error: () => {
        this.notificationService.error('No se pudieron cargar las categorías del catálogo.');
      }
    });

    // Cargar productos
    this.catalogoService.getProductos(false).subscribe({
      next: (prods) => {
        this.productos.set(prods);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.notificationService.error('Error al consultar productos desde el backend.');
      }
    });
  }

  selectCategoria(catId: number | null): void {
    this.selectedCategoriaId.set(catId);
  }

  toggleSoloDisponibles(): void {
    this.soloDisponibles.update((v) => !v);
  }

  getDishImageUrl(producto: ProductoResponse): string {
    return this.catalogoService.getDishImage(producto);
  }

  onImgError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/dishes/plato-default.svg';
  }
}
