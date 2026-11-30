import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PedidoService } from '../../core/services/pedido.service';
import { PagoService } from '../../core/services/pago.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PedidoResponse } from '../../core/models/pedido.model';
import { MetodoPago, PagoResponse } from '../../core/models/pago.model';

type ActiveTab = 'cobros' | 'historial';

@Component({
  selector: 'app-caja',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './caja.component.html',
  styleUrl: './caja.component.css'
})
export class CajaComponent implements OnInit {
  private readonly pedidoService = inject(PedidoService);
  private readonly pagoService = inject(PagoService);
  private readonly catalogoService = inject(CatalogoService);
  readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  readonly activeTab = signal<ActiveTab>('cobros');
  readonly pedidos = signal<PedidoResponse[]>([]);
  readonly pagos = signal<PagoResponse[]>([]);
  readonly isLoadingPedidos = signal(false);
  readonly isLoadingPagos = signal(false);

  // Modal de Cobro
  readonly selectedPedido = signal<PedidoResponse | null>(null);
  readonly selectedMetodo = signal<MetodoPago>('EFECTIVO');
  readonly montoRecibido = signal<number | null>(null);
  readonly isSubmittingPago = signal(false);
  readonly pagoSuccessModal = signal<PagoResponse | null>(null);

  // Filtros de Historial
  readonly filtroMetodoHistorial = signal<MetodoPago | 'TODOS'>('TODOS');
  readonly searchHistorial = signal<string>('');

  readonly pedidosPorCobrar = computed(() =>
    this.pedidos().filter((p) => p.estado === 'SERVIDO')
  );

  readonly otrosPedidosEnCurso = computed(() =>
    this.pedidos().filter((p) => p.estado === 'RECIBIDO' || p.estado === 'EN_PREPARACION' || p.estado === 'LISTO')
  );

  readonly totalRecaudado = computed(() =>
    this.pagos().reduce((acc, p) => acc + Number(p.monto), 0)
  );

  readonly pagosFiltrados = computed(() => {
    const list = this.pagos();
    const metodo = this.filtroMetodoHistorial();
    const query = this.searchHistorial().toLowerCase().trim();

    return list.filter((p) => {
      if (metodo !== 'TODOS' && p.metodoPago !== metodo) {
        return false;
      }
      if (query) {
        const matchId = p.idPago.toString().includes(query);
        const matchPedido = p.idPedido.toString().includes(query);
        const matchCajero = (p.cajero || '').toLowerCase().includes(query);
        return matchId || matchPedido || matchCajero;
      }
      return true;
    });
  });

  // Cálculo de vuelto para efectivo
  readonly vuelto = computed<number | null>(() => {
    const ped = this.selectedPedido();
    const metodo = this.selectedMetodo();
    const recibido = this.montoRecibido();

    if (!ped || metodo !== 'EFECTIVO' || recibido === null || recibido === undefined) {
      return null;
    }

    return Math.round((recibido - ped.total) * 100) / 100;
  });

  readonly isEfectivoValido = computed<boolean>(() => {
    if (this.selectedMetodo() !== 'EFECTIVO') return true;
    const v = this.vuelto();
    return v !== null && v >= 0;
  });

  get canManageCaja(): boolean {
    return this.authService.hasRole(['CAJERO', 'ADMINISTRADOR']);
  }

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cargarPedidos();
    this.cargarHistorialPagos();
  }

  cargarPedidos(isManual: boolean = false): void {
    if (isManual) {
      this.isLoadingPedidos.set(true);
    }

    this.pedidoService.listarPedidos().subscribe({
      next: (data) => {
        // Ordenar con pedidos recientes primero
        const sorted = [...data].sort((a, b) => b.idPedido - a.idPedido);
        this.pedidos.set(sorted);
        this.isLoadingPedidos.set(false);
        if (isManual) {
          this.notificationService.success('Lista de comandas actualizada.');
        }
      },
      error: () => {
        this.isLoadingPedidos.set(false);
        if (isManual) {
          this.notificationService.error('Error al consultar comandas desde el backend.');
        }
      }
    });
  }

  cargarHistorialPagos(isManual: boolean = false): void {
    if (isManual) {
      this.isLoadingPagos.set(true);
    }

    this.pagoService.getPagos().subscribe({
      next: (data) => {
        // Ordenar con los pagos más recientes primero
        const sorted = [...data].sort((a, b) => b.idPago - a.idPago);
        this.pagos.set(sorted);
        this.isLoadingPagos.set(false);
        if (isManual) {
          this.notificationService.success('Historial de pagos actualizado.');
        }
      },
      error: () => {
        this.isLoadingPagos.set(false);
        if (isManual) {
          this.notificationService.error('Error al consultar historial de pagos.');
        }
      }
    });
  }

  iniciarCobro(pedido: PedidoResponse): void {
    if (pedido.estado !== 'SERVIDO') {
      this.notificationService.warning(
        `El pedido #${pedido.idPedido} se encuentra en estado "${pedido.estado}". Solo se pueden cobrar comandas en estado SERVIDO.`,
        'Atención en Sala'
      );
      return;
    }

    this.selectedPedido.set(pedido);
    this.selectedMetodo.set('EFECTIVO');
    // Pre-cargar el monto exacto como sugerencia inicial
    this.montoRecibido.set(pedido.total);
  }

  cerrarCobroModal(): void {
    this.selectedPedido.set(null);
    this.montoRecibido.set(null);
    this.isSubmittingPago.set(false);
  }

  seleccionarMetodo(metodo: MetodoPago): void {
    this.selectedMetodo.set(metodo);
    if (metodo === 'EFECTIVO' && this.selectedPedido()) {
      this.montoRecibido.set(this.selectedPedido()!.total);
    } else {
      this.montoRecibido.set(null);
    }
  }

  fijarBillete(monto: number): void {
    this.montoRecibido.set(monto);
  }

  confirmarPago(): void {
    const pedido = this.selectedPedido();
    if (!pedido || this.isSubmittingPago()) return;

    if (this.selectedMetodo() === 'EFECTIVO' && !this.isEfectivoValido()) {
      this.notificationService.warning('El monto recibido en efectivo es insuficiente para cubrir el total.');
      return;
    }

    const idCajero = this.authService.currentUser()?.idUsuario ?? 1;
    this.isSubmittingPago.set(true);

    this.pagoService.registrarPago(pedido.idPedido, {
      idCajero,
      metodoPago: this.selectedMetodo()
    }).subscribe({
      next: (pagoRealizado) => {
        this.isSubmittingPago.set(false);
        this.selectedPedido.set(null);
        this.montoRecibido.set(null);

        // Mostrar modal de comprobante y confirmación
        this.pagoSuccessModal.set(pagoRealizado);

        this.notificationService.success(
          `Comprobante #${pagoRealizado.idPago} emitido por S/ ${Number(pagoRealizado.monto).toFixed(2)}. Mesa #${pedido.numeroMesa} liberada.`,
          'Pago Registrado'
        );

        // Refrescar ambas listas
        this.cargarPedidos();
        this.cargarHistorialPagos();
      },
      error: (err) => {
        this.isSubmittingPago.set(false);
        const msg = err.error?.mensaje || 'Error al procesar el pago en el backend.';
        this.notificationService.error(msg, 'Error en Caja');
      }
    });
  }

  cerrarSuccessModal(): void {
    this.pagoSuccessModal.set(null);
  }

  getDishImage(nombre: string): string {
    return this.catalogoService.getDishImage(nombre);
  }

  onImgError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    imgElement.src = 'assets/dishes/plato-default.svg';
  }

  getMetodoBadgeClass(metodo: MetodoPago): string {
    switch (metodo) {
      case 'EFECTIVO': return 'metodo-efectivo';
      case 'TARJETA': return 'metodo-tarjeta';
      case 'YAPE_PLIN': return 'metodo-yape';
      default: return '';
    }
  }
}
