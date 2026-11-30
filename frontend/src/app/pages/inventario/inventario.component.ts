import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventarioService } from '../../core/services/inventario.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { InsumoResponse, RecetaResponse } from '../../core/models/inventario.model';
import { ProductoResponse } from '../../core/models/catalogo.model';

type InventarioTab = 'insumos' | 'recetas';

@Component({
  selector: 'app-inventario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventario.component.html',
  styleUrl: './inventario.component.css'
})
export class InventarioComponent implements OnInit {
  private readonly inventarioService = inject(InventarioService);
  private readonly catalogoService = inject(CatalogoService);
  readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly activeTab = signal<InventarioTab>('insumos');
  readonly insumos = signal<InsumoResponse[]>([]);
  readonly productos = signal<ProductoResponse[]>([]);
  readonly isLoadingInsumos = signal(false);
  readonly isLoadingProductos = signal(false);

  // Filtros de Insumos
  readonly filterOnlyAlerts = signal<boolean>(false);
  readonly searchQuery = signal<string>('');

  // Reposición de Stock
  readonly selectedInsumoParaReponer = signal<InsumoResponse | null>(null);
  readonly cantidadReponer = signal<number | null>(null);
  readonly isSubmittingReposicion = signal(false);

  // Recetas
  readonly selectedProductoId = signal<number | null>(null);
  readonly recetaItems = signal<RecetaResponse[]>([]);
  readonly isLoadingReceta = signal(false);

  // Permisos y Roles
  readonly currentRole = this.authService.currentRole;
  readonly isAdmin = computed(() => this.authService.hasRole('ADMINISTRADOR'));
  readonly isCocinero = computed(() => this.authService.hasRole('COCINERO'));

  // Métricas calculadas
  readonly totalInsumos = computed(() => this.insumos().length);
  readonly totalBajoMinimo = computed(() => this.insumos().filter((i) => i.bajoMinimo).length);
  readonly totalOptimos = computed(() => this.insumos().filter((i) => !i.bajoMinimo).length);

  readonly insumosFiltrados = computed(() => {
    let list = this.insumos();
    if (this.filterOnlyAlerts()) {
      list = list.filter((i) => i.bajoMinimo);
    }
    const query = this.searchQuery().toLowerCase().trim();
    if (query) {
      list = list.filter(
        (i) =>
          i.nombre.toLowerCase().includes(query) ||
          i.unidadMedida.toLowerCase().includes(query)
      );
    }
    return list;
  });

  readonly selectedProducto = computed(() =>
    this.productos().find((p) => p.idProducto === this.selectedProductoId()) || null
  );

  readonly nuevoStockEstimado = computed<number | null>(() => {
    const insumo = this.selectedInsumoParaReponer();
    const cant = this.cantidadReponer();
    if (!insumo || cant == null || cant <= 0) return null;
    return Number((Number(insumo.stockActual) + Number(cant)).toFixed(3));
  });

  ngOnInit(): void {
    this.cargarInsumos();
    this.cargarProductos();
  }

  cargarInsumos(): void {
    this.isLoadingInsumos.set(true);
    this.inventarioService.getInsumos().subscribe({
      next: (data) => {
        this.insumos.set(data);
        this.isLoadingInsumos.set(false);
      },
      error: (err) => {
        this.isLoadingInsumos.set(false);
        this.notificationService.error(
          err?.error?.mensaje || 'No se pudo cargar el inventario de insumos.',
          'Error de Conexión'
        );
      }
    });
  }

  cargarProductos(): void {
    this.isLoadingProductos.set(true);
    this.catalogoService.getProductos().subscribe({
      next: (data) => {
        this.productos.set(data);
        this.isLoadingProductos.set(false);
        if (data.length > 0 && !this.selectedProductoId()) {
          this.seleccionarProductoReceta(data[0].idProducto);
        }
      },
      error: () => {
        this.isLoadingProductos.set(false);
      }
    });
  }

  seleccionarProductoReceta(idProducto: number): void {
    this.selectedProductoId.set(idProducto);
    this.isLoadingReceta.set(true);
    this.inventarioService.getRecetaPorProducto(idProducto).subscribe({
      next: (receta) => {
        this.recetaItems.set(receta);
        this.isLoadingReceta.set(false);
      },
      error: (err) => {
        this.recetaItems.set([]);
        this.isLoadingReceta.set(false);
        this.notificationService.error(
          err?.error?.mensaje || 'No se pudo consultar la receta del plato.',
          'Error al Cargar Receta'
        );
      }
    });
  }

  abrirModalReposicion(insumo: InsumoResponse): void {
    if (!this.isAdmin()) {
      this.notificationService.warning(
        'Solo los administradores tienen permiso para registrar reposiciones de stock.',
        'Permiso Requerido'
      );
      return;
    }
    this.selectedInsumoParaReponer.set(insumo);
    this.cantidadReponer.set(null);
  }

  cerrarModalReposicion(): void {
    if (this.isSubmittingReposicion()) return;
    this.selectedInsumoParaReponer.set(null);
    this.cantidadReponer.set(null);
  }

  confirmarReposicion(): void {
    const insumo = this.selectedInsumoParaReponer();
    const cant = this.cantidadReponer();

    if (!insumo) return;

    if (!cant || cant <= 0) {
      this.notificationService.warning('Ingresa una cantidad válida mayor a cero para la reposición.');
      return;
    }

    this.isSubmittingReposicion.set(true);
    this.inventarioService.reponerStock(insumo.idInsumo, cant).subscribe({
      next: (actualizado) => {
        this.isSubmittingReposicion.set(false);
        this.notificationService.success(
          `Stock de ${actualizado.nombre} repuesto a ${actualizado.stockActual} ${actualizado.unidadMedida}.`,
          'Reposición Exitosa'
        );
        this.cerrarModalReposicion();
        this.cargarInsumos();
      },
      error: (err) => {
        this.isSubmittingReposicion.set(false);
        this.notificationService.error(
          err?.error?.mensaje || 'Ocurrió un error al procesar la reposición.',
          'Error al Reponer'
        );
      }
    });
  }

  getDishImage(productoOrName: ProductoResponse | string | null | undefined): string {
    return this.catalogoService.getDishImage(productoOrName);
  }

  getInsumoStockRelacionado(idInsumo: number): InsumoResponse | undefined {
    return this.insumos().find((i) => i.idInsumo === idInsumo);
  }

  toggleAlertasFilter(): void {
    this.filterOnlyAlerts.update((v) => !v);
  }
}
