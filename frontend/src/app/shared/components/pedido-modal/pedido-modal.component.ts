import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../../core/services/pedido.service';
import { CatalogoService } from '../../../core/services/catalogo.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { DetalleResponse, EstadoPedido, PedidoResponse } from '../../../core/models/pedido.model';
import { ProductoResponse } from '../../../core/models/catalogo.model';

@Component({
  selector: 'app-pedido-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pedido-modal.component.html',
  styleUrl: './pedido-modal.component.css'
})
export class PedidoModalComponent {
  private readonly pedidoService = inject(PedidoService);
  private readonly catalogoService = inject(CatalogoService);
  readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  @Input({ required: true }) pedido!: PedidoResponse;
  @Output() closed = new EventEmitter<void>();
  @Output() pedidoUpdated = new EventEmitter<PedidoResponse>();

  // Catálogo de productos disponibles para agregar
  readonly productos = signal<ProductoResponse[]>([]);
  readonly isLoadingProductos = signal(false);

  // Formulario de agregar ítem
  readonly selectedProductoId = signal<number | null>(null);
  readonly cantidad = signal<number>(1);
  readonly observacion = signal<string>('');

  // Estados de carga para evitar doble clic
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  get isModificable(): boolean {
    return this.pedido.estado === 'RECIBIDO';
  }

  get canManagePedido(): boolean {
    return this.authService.hasRole(['MESERO', 'ADMINISTRADOR']);
  }

  getDishImage(productoOrName: ProductoResponse | string): string {
    return this.catalogoService.getDishImage(productoOrName);
  }

  onImgError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/dishes/plato-default.svg';
  }

  getSelectedProduct(): ProductoResponse | undefined {
    const id = this.selectedProductoId();
    return this.productos().find((p) => p.idProducto === id);
  }

  ngOnInit(): void {
    if (this.canManagePedido) {
      this.cargarProductosDisponibles();
    }
  }

  cargarProductosDisponibles(): void {
    this.isLoadingProductos.set(true);
    this.catalogoService.getProductos(true).subscribe({
      next: (prods) => {
        this.productos.set(prods);
        if (prods.length > 0 && !this.selectedProductoId()) {
          this.selectedProductoId.set(prods[0].idProducto);
        }
        this.isLoadingProductos.set(false);
      },
      error: () => {
        this.isLoadingProductos.set(false);
      }
    });
  }

  agregarItem(): void {
    const idProd = this.selectedProductoId();
    const cant = this.cantidad();
    if (!idProd || cant <= 0 || this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.pedidoService.agregarDetalle(this.pedido.idPedido, {
      idProducto: idProd,
      cantidad: cant,
      observacion: this.observacion().trim() || null
    }).subscribe({
      next: (updated) => {
        this.pedido = updated;
        this.pedidoUpdated.emit(updated);
        this.isSubmitting.set(false);
        this.cantidad.set(1);
        this.observacion.set('');
        this.notificationService.success('Plato agregado a la comanda correctamente.');
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const msg = err.error?.mensaje || 'Error al agregar el producto. Verifique disponibilidad y stock.';
        this.errorMessage.set(msg);
        this.notificationService.error(msg, 'No se pudo agregar');
      }
    });
  }

  modificarCantidad(detalle: DetalleResponse, delta: number): void {
    if (!this.isModificable || this.isSubmitting()) return;
    const nuevaCantidad = detalle.cantidad + delta;
    if (nuevaCantidad <= 0) {
      this.eliminarItem(detalle);
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.pedidoService.modificarDetalle(this.pedido.idPedido, detalle.idDetalle, {
      cantidad: nuevaCantidad,
      observacion: detalle.observacion
    }).subscribe({
      next: (updated) => {
        this.pedido = updated;
        this.pedidoUpdated.emit(updated);
        this.isSubmitting.set(false);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const msg = err.error?.mensaje || 'Error al actualizar la cantidad.';
        this.errorMessage.set(msg);
        this.notificationService.error(msg);
      }
    });
  }

  eliminarItem(detalle: DetalleResponse): void {
    if (!this.isModificable || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.pedidoService.eliminarDetalle(this.pedido.idPedido, detalle.idDetalle).subscribe({
      next: (updated) => {
        this.pedido = updated;
        this.pedidoUpdated.emit(updated);
        this.isSubmitting.set(false);
        this.notificationService.info(`Se retiró "${detalle.producto}" de la comanda.`);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const msg = err.error?.mensaje || 'No se pudo retirar el plato.';
        this.errorMessage.set(msg);
        this.notificationService.error(msg);
      }
    });
  }

  enviarACocina(): void {
    if (this.pedido.detalles.length === 0) {
      this.notificationService.warning('Debe agregar al menos un plato a la comanda antes de enviarla a cocina.');
      return;
    }
    if (this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.pedidoService.cambiarEstado(this.pedido.idPedido, 'EN_PREPARACION').subscribe({
      next: (updated) => {
        this.pedido = updated;
        this.pedidoUpdated.emit(updated);
        this.isSubmitting.set(false);
        this.notificationService.success(
          `Comanda enviada a cocina. El pedido #${updated.idPedido} pasó a preparación.`,
          'Enviado a Cocina'
        );
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const msg = err.error?.mensaje || 'No se pudo enviar la orden a cocina.';
        this.errorMessage.set(msg);
        this.notificationService.error(msg);
      }
    });
  }

  servirPedido(): void {
    if (this.isSubmitting()) return;
    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    this.pedidoService.cambiarEstado(this.pedido.idPedido, 'SERVIDO').subscribe({
      next: (updated) => {
        this.pedido = updated;
        this.pedidoUpdated.emit(updated);
        this.isSubmitting.set(false);
        this.notificationService.success(
          `Platos servidos en Mesa #${updated.numeroMesa}. Pedido #${updated.idPedido} listo para caja.`,
          'Pedido Servido'
        );
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const msg = err.error?.mensaje || 'No se pudo marcar el pedido como servido.';
        this.errorMessage.set(msg);
        this.notificationService.error(msg);
      }
    });
  }

  cancelarPedido(): void {
    if (this.isSubmitting()) return;
    if (!confirm(`¿Estás seguro de cancelar el pedido #${this.pedido.idPedido}? Esta acción liberará la mesa.`)) {
      return;
    }

    this.isSubmitting.set(true);
    this.pedidoService.cambiarEstado(this.pedido.idPedido, 'CANCELADO').subscribe({
      next: (updated) => {
        this.isSubmitting.set(false);
        this.pedidoUpdated.emit(updated);
        this.notificationService.warning(`El pedido #${updated.idPedido} ha sido cancelado.`);
        this.closed.emit();
      },
      error: (err) => {
        this.isSubmitting.set(false);
        const msg = err.error?.mensaje || 'No se pudo cancelar el pedido.';
        this.errorMessage.set(msg);
        this.notificationService.error(msg);
      }
    });
  }

  cerrar(): void {
    this.closed.emit();
  }

  getEstadoBadgeClass(estado: EstadoPedido): string {
    switch (estado) {
      case 'RECIBIDO': return 'estado-recibido';
      case 'EN_PREPARACION': return 'estado-preparacion';
      case 'LISTO': return 'estado-listo';
      case 'SERVIDO': return 'estado-servido';
      case 'PAGADO': return 'estado-pagado';
      case 'CANCELADO': return 'estado-cancelado';
      default: return '';
    }
  }
}
