import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PedidoService } from '../../core/services/pedido.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PedidoResponse } from '../../core/models/pedido.model';

@Component({
  selector: 'app-cocina',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cocina.component.html',
  styleUrl: './cocina.component.css'
})
export class CocinaComponent implements OnInit, OnDestroy {
  private readonly pedidoService = inject(PedidoService);
  private readonly catalogoService = inject(CatalogoService);
  readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly pedidos = signal<PedidoResponse[]>([]);
  readonly isLoading = signal(false);
  readonly isAdvancing = signal<number | null>(null);
  readonly lastUpdated = signal<Date>(new Date());
  readonly autoRefresh = signal(true);

  // Rastreo de pedidos nuevos para alertas visuales y sonoras/notificaciones
  private previousOrderIds = new Set<number>();
  readonly newOrderIds = signal<Set<number>>(new Set());

  private refreshIntervalId: any = null;

  readonly recibidos = computed(() =>
    this.pedidos().filter((p) => p.estado === 'RECIBIDO')
  );

  readonly enPreparacion = computed(() =>
    this.pedidos().filter((p) => p.estado === 'EN_PREPARACION')
  );

  readonly listos = computed(() =>
    this.pedidos().filter((p) => p.estado === 'LISTO')
  );

  readonly totalActivos = computed(
    () => this.recibidos().length + this.enPreparacion().length + this.listos().length
  );

  get canAdvance(): boolean {
    return this.authService.hasRole(['COCINERO', 'ADMINISTRADOR']);
  }

  ngOnInit(): void {
    this.cargarPedidos(false, true);
    this.setupAutoRefresh();
  }

  ngOnDestroy(): void {
    if (this.refreshIntervalId) {
      clearInterval(this.refreshIntervalId);
    }
  }

  cargarPedidos(isManual: boolean = false, isInitial: boolean = false): void {
    if (isManual) {
      this.isLoading.set(true);
    }

    this.pedidoService.listarPedidos().subscribe({
      next: (data) => {
        // Cocina monitorea pedidos en los 3 estados operativos activos
        const kitchenOrders = data.filter((p) =>
          p.estado === 'RECIBIDO' || p.estado === 'EN_PREPARACION' || p.estado === 'LISTO'
        );

        // Detectar nuevos pedidos que no estaban en la iteración anterior
        if (!isInitial) {
          const incomingNewIds = new Set<number>();
          let hasNewRecibido = false;

          for (const order of kitchenOrders) {
            if (order.estado === 'RECIBIDO' && !this.previousOrderIds.has(order.idPedido)) {
              incomingNewIds.add(order.idPedido);
              hasNewRecibido = true;
              this.notificationService.info(
                `Comanda entrante: Pedido #${order.idPedido} en Mesa #${order.numeroMesa} (${order.detalles.length} platos).`,
                '¡Nueva Comanda en Cocina!'
              );
            }
          }

          if (hasNewRecibido) {
            this.newOrderIds.set(incomingNewIds);
          }
        }

        // Actualizar conjunto de IDs conocidos
        this.previousOrderIds = new Set(kitchenOrders.map((p) => p.idPedido));
        this.pedidos.set(kitchenOrders);
        this.lastUpdated.set(new Date());
        this.isLoading.set(false);

        if (isManual) {
          this.notificationService.success('Comandas de cocina sincronizadas con el backend.');
        }
      },
      error: () => {
        this.isLoading.set(false);
        if (isManual) {
          this.notificationService.error('Error al sincronizar comandas con el backend.');
        }
      }
    });
  }

  avanzarPedido(pedido: PedidoResponse): void {
    if (!this.canAdvance || this.isAdvancing() !== null) {
      return;
    }

    const idCocinero = this.authService.currentUser()?.idUsuario ?? 1;
    this.isAdvancing.set(pedido.idPedido);

    this.pedidoService.avanzarPedido(pedido.idPedido, idCocinero).subscribe({
      next: (updated) => {
        this.isAdvancing.set(null);

        // Quitar de lista de nuevos si estaba presente
        if (this.newOrderIds().has(pedido.idPedido)) {
          const currentNew = new Set(this.newOrderIds());
          currentNew.delete(pedido.idPedido);
          this.newOrderIds.set(currentNew);
        }

        const nuevoEstadoTexto = updated.estado === 'EN_PREPARACION' ? 'En Preparación' : 'Listo para Servir';
        this.notificationService.success(
          `Pedido #${updated.idPedido} (Mesa #${updated.numeroMesa}) avanzó a: ${nuevoEstadoTexto}.`,
          'Avance de Cocina'
        );

        this.cargarPedidos(false);
      },
      error: (err) => {
        this.isAdvancing.set(null);
        const msg = err.error?.mensaje || 'No se pudo avanzar el estado del pedido en cocina.';
        this.notificationService.error(msg, 'Error al avanzar pedido');
      }
    });
  }

  toggleAutoRefresh(): void {
    this.autoRefresh.update((v) => !v);
    this.setupAutoRefresh();
  }

  private setupAutoRefresh(): void {
    if (this.refreshIntervalId) {
      clearInterval(this.refreshIntervalId);
      this.refreshIntervalId = null;
    }

    if (this.autoRefresh()) {
      // Sincronización automática periódica cada 10 segundos según requerimiento
      this.refreshIntervalId = setInterval(() => {
        this.cargarPedidos(false);
      }, 10000);
    }
  }

  getDishImage(nombre: string): string {
    return this.catalogoService.getDishImage(nombre);
  }

  onImgError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/dishes/plato-default.svg';
  }

  isNewOrder(idPedido: number): boolean {
    return this.newOrderIds().has(idPedido);
  }

  getTimeElapsed(fechaHoraStr: string): string {
    if (!fechaHoraStr) return '';
    const diffMs = new Date().getTime() - new Date(fechaHoraStr).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Hace un instante';
    if (diffMins === 1) return 'Hace 1 min';
    return `Hace ${diffMins} mins`;
  }
}
