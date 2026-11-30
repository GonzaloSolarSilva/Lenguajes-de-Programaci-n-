import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../core/services/pedido.service';
import { MesaService } from '../../core/services/mesa.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { EstadoPedido, PedidoResponse } from '../../core/models/pedido.model';
import { MesaResponse } from '../../core/models/mesa.model';
import { PedidoModalComponent } from '../../shared/components/pedido-modal/pedido-modal.component';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule, PedidoModalComponent],
  templateUrl: './pedidos.component.html',
  styleUrl: './pedidos.component.css'
})
export class PedidosComponent implements OnInit {
  private readonly pedidoService = inject(PedidoService);
  private readonly mesaService = inject(MesaService);
  readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly pedidos = signal<PedidoResponse[]>([]);
  readonly mesasLibres = signal<MesaResponse[]>([]);
  readonly isLoading = signal(false);
  readonly isCreating = signal(false);

  // Filtros
  readonly selectedEstado = signal<EstadoPedido | null>(null);
  readonly searchTerm = signal<string>('');

  // Modal de Comanda
  readonly activePedido = signal<PedidoResponse | null>(null);

  // Modal para Abrir Nuevo Pedido
  readonly showNewOrderModal = signal(false);
  readonly selectedMesaId = signal<number | null>(null);

  readonly estadosDisponibles: EstadoPedido[] = [
    'RECIBIDO',
    'EN_PREPARACION',
    'LISTO',
    'SERVIDO',
    'PAGADO',
    'CANCELADO'
  ];

  readonly filteredPedidos = computed(() => {
    const list = this.pedidos();
    const query = this.searchTerm().toLowerCase().trim();
    const estado = this.selectedEstado();

    return list.filter((p) => {
      if (estado && p.estado !== estado) {
        return false;
      }
      if (query) {
        const matchMesa = p.numeroMesa.toString().includes(query);
        const matchId = p.idPedido.toString().includes(query);
        const matchMesero = (p.mesero || '').toLowerCase().includes(query);
        return matchMesa || matchId || matchMesero;
      }
      return true;
    });
  });

  get canCreateOrder(): boolean {
    return this.authService.hasRole(['MESERO', 'ADMINISTRADOR']);
  }

  ngOnInit(): void {
    this.cargarPedidos();
  }

  cargarPedidos(isManual: boolean = false): void {
    if (isManual) {
      this.isLoading.set(true);
    }
    this.pedidoService.listarPedidos().subscribe({
      next: (data) => {
        // Ordenar con pedidos más recientes primero
        const sorted = [...data].sort((a, b) => b.idPedido - a.idPedido);
        this.pedidos.set(sorted);
        this.isLoading.set(false);
        if (isManual) {
          this.notificationService.success('Lista de pedidos actualizada.');
        }
      },
      error: () => {
        this.isLoading.set(false);
        if (isManual) {
          this.notificationService.error('Error al listar pedidos desde el backend.');
        }
      }
    });
  }

  openNewOrderDialog(): void {
    this.mesaService.getMesas().subscribe({
      next: (mesas) => {
        const libres = mesas.filter((m) => m.estado === 'LIBRE');
        this.mesasLibres.set(libres);
        if (libres.length > 0) {
          this.selectedMesaId.set(libres[0].idMesa);
          this.showNewOrderModal.set(true);
        } else {
          this.notificationService.warning('No hay mesas libres disponibles en este momento.');
        }
      },
      error: () => {
        this.notificationService.error('No se pudieron consultar las mesas libres.');
      }
    });
  }

  closeNewOrderDialog(): void {
    this.showNewOrderModal.set(false);
    this.selectedMesaId.set(null);
  }

  confirmarNuevoPedido(): void {
    const idMesa = this.selectedMesaId();
    if (!idMesa || this.isCreating()) return;

    const idMesero = this.authService.currentUser()?.idUsuario ?? 1;

    this.isCreating.set(true);
    this.pedidoService.crearPedido({ idMesa, idMesero }).subscribe({
      next: (nuevoPedido) => {
        this.isCreating.set(false);
        this.showNewOrderModal.set(false);
        this.notificationService.success(
          `Pedido #${nuevoPedido.idPedido} creado con éxito para Mesa #${nuevoPedido.numeroMesa}.`,
          'Pedido Abierto'
        );
        this.cargarPedidos();
        // Abrir inmediatamente la comanda para añadir productos
        this.activePedido.set(nuevoPedido);
      },
      error: (err) => {
        this.isCreating.set(false);
        const msg = err.error?.mensaje || 'Error al crear el pedido. Verifique el estado de la mesa.';
        this.notificationService.error(msg, 'No se pudo crear');
      }
    });
  }

  seleccionarPedido(pedido: PedidoResponse): void {
    this.activePedido.set(pedido);
  }

  onPedidoUpdated(updated: PedidoResponse): void {
    this.activePedido.set(updated);
    this.cargarPedidos();
  }

  closePedidoModal(): void {
    this.activePedido.set(null);
    this.cargarPedidos();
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
