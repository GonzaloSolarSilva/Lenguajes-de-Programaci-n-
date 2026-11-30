import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MesaService } from '../../core/services/mesa.service';
import { PedidoService } from '../../core/services/pedido.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { MesaResponse, MesasSummary } from '../../core/models/mesa.model';
import { PedidoResponse } from '../../core/models/pedido.model';
import { PedidoModalComponent } from '../../shared/components/pedido-modal/pedido-modal.component';

@Component({
  selector: 'app-mesas',
  standalone: true,
  imports: [CommonModule, PedidoModalComponent],
  templateUrl: './mesas.component.html',
  styleUrl: './mesas.component.css'
})
export class MesasComponent implements OnInit, OnDestroy {
  private readonly mesaService = inject(MesaService);
  private readonly pedidoService = inject(PedidoService);
  readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly mesas = signal<MesaResponse[]>([]);
  readonly isLoading = signal(false);
  readonly isCreatingOrder = signal<number | null>(null); // idMesa que está abriendo pedido
  readonly lastUpdated = signal<Date>(new Date());
  readonly autoRefresh = signal(true);

  // Pedido activo seleccionado para el modal
  readonly activePedido = signal<PedidoResponse | null>(null);
  readonly isOpeningActivePedido = signal(false);

  private refreshIntervalId: any = null;

  readonly summary = computed<MesasSummary>(() => {
    const list = this.mesas();
    const total = list.length;
    const libres = list.filter((m) => m.estado === 'LIBRE').length;
    const ocupadas = list.filter((m) => m.estado === 'OCUPADA').length;
    return { total, libres, ocupadas };
  });

  readonly occupancyRate = computed<number>(() => {
    const s = this.summary();
    return s.total > 0 ? Math.round((s.ocupadas / s.total) * 100) : 0;
  });

  get canOpenOrder(): boolean {
    return this.authService.hasRole(['MESERO', 'ADMINISTRADOR']);
  }

  get canViewOrder(): boolean {
    return this.authService.hasRole(['MESERO', 'CAJERO', 'ADMINISTRADOR']);
  }

  ngOnInit(): void {
    this.cargarMesas();
    this.setupAutoRefresh();
  }

  ngOnDestroy(): void {
    if (this.refreshIntervalId) {
      clearInterval(this.refreshIntervalId);
    }
  }

  cargarMesas(isManual: boolean = false): void {
    if (isManual) {
      this.isLoading.set(true);
    }

    this.mesaService.getMesas().subscribe({
      next: (data) => {
        // Ordenar por número de mesa ascendentemente
        const sorted = [...data].sort((a, b) => a.numero - b.numero);
        this.mesas.set(sorted);
        this.lastUpdated.set(new Date());
        this.isLoading.set(false);
        if (isManual) {
          this.notificationService.success('Estado de mesas actualizado.');
        }
      },
      error: () => {
        this.isLoading.set(false);
        if (isManual) {
          this.notificationService.error('Error al consultar mesas en el servidor.');
        }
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
      // Polling periódico cada 20 segundos
      this.refreshIntervalId = setInterval(() => {
        this.cargarMesas(false);
      }, 20000);
    }
  }

  onMesaClick(mesa: MesaResponse): void {
    if (mesa.estado === 'OCUPADA') {
      this.consultarPedidoActivo(mesa);
    } else if (this.canOpenOrder) {
      this.abrirPedidoEnMesa(mesa);
    }
  }

  abrirPedidoEnMesa(mesa: MesaResponse): void {
    if (!this.canOpenOrder || this.isCreatingOrder()) {
      return;
    }

    const currentUserId = this.authService.currentUser()?.idUsuario;
    // Si es admin o mesero, se asigna el idUsuario autenticado (fallback seguro 1)
    const idMesero = currentUserId ?? 1;

    this.isCreatingOrder.set(mesa.idMesa);

    this.pedidoService.crearPedido({
      idMesa: mesa.idMesa,
      idMesero
    }).subscribe({
      next: (nuevoPedido) => {
        this.isCreatingOrder.set(null);
        this.notificationService.success(
          `Pedido #${nuevoPedido.idPedido} abierto en Mesa #${mesa.numero}.`,
          'Mesa Abierta'
        );
        // Actualizar lista de mesas localmente para reflejarla OCUPADA
        this.cargarMesas();
        // Abrir inmediatamente el modal de comanda para que agregue productos
        this.activePedido.set(nuevoPedido);
      },
      error: (err) => {
        this.isCreatingOrder.set(null);
        const msg = err.error?.mensaje || `No se pudo abrir comanda en la Mesa #${mesa.numero}.`;
        this.notificationService.error(msg, 'Error al abrir mesa');
      }
    });
  }

  consultarPedidoActivo(mesa: MesaResponse): void {
    if (this.isOpeningActivePedido()) return;

    this.isOpeningActivePedido.set(true);

    this.pedidoService.getPedidoActivoPorMesa(mesa.idMesa).subscribe({
      next: (pedido) => {
        this.isOpeningActivePedido.set(false);
        this.activePedido.set(pedido);
      },
      error: (err) => {
        this.isOpeningActivePedido.set(false);
        const msg = err.error?.mensaje || `No se encontró pedido activo en la Mesa #${mesa.numero}.`;
        this.notificationService.warning(msg);
      }
    });
  }

  onPedidoUpdated(updated: PedidoResponse): void {
    this.activePedido.set(updated);
    // Si el estado pasó a PAGADO o CANCELADO, la mesa se libera
    if (updated.estado === 'PAGADO' || updated.estado === 'CANCELADO') {
      this.cargarMesas();
    }
  }

  closePedidoModal(): void {
    this.activePedido.set(null);
    this.cargarMesas();
  }
}
