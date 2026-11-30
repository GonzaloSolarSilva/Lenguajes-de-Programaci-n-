import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ReporteService } from '../../core/services/reporte.service';
import { PedidoService } from '../../core/services/pedido.service';
import { MesaService } from '../../core/services/mesa.service';
import { InventarioService } from '../../core/services/inventario.service';
import { DashboardResponse } from '../../core/models/reporte.model';
import { EstadoPedido, PedidoResponse } from '../../core/models/pedido.model';
import { MesaResponse } from '../../core/models/mesa.model';
import { NAV_ITEMS, NavItem } from '../../core/models/navigation.model';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css'
})
export class InicioComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly reporteService = inject(ReporteService);
  private readonly pedidoService = inject(PedidoService);
  private readonly mesaService = inject(MesaService);
  private readonly inventarioService = inject(InventarioService);

  readonly dashboardData = signal<DashboardResponse | null>(null);
  readonly pedidos = signal<PedidoResponse[]>([]);
  readonly mesas = signal<MesaResponse[]>([]);
  readonly alertasInsumosCount = signal<number>(0);
  readonly isLoading = signal<boolean>(false);

  // Usuario y Permisos
  readonly currentUser = this.authService.currentUser;
  readonly currentRole = this.authService.currentRole;
  readonly currentUserName = this.authService.currentUserName;

  readonly isAdmin = computed(() => this.authService.hasRole('ADMINISTRADOR'));
  readonly isCajero = computed(() => this.authService.hasRole('CAJERO'));
  readonly isMesero = computed(() => this.authService.hasRole('MESERO'));
  readonly isCocinero = computed(() => this.authService.hasRole('COCINERO'));

  // Módulos disponibles según rol
  readonly availableModules = computed<NavItem[]>(() => {
    const role = this.currentRole();
    if (!role) return [];
    return NAV_ITEMS.filter((item) =>
      item.roles.some((r) => r.toUpperCase() === role.toUpperCase())
    );
  });

  // Métricas Consolidadas Adaptadas al Rol
  readonly totalMesas = computed(() => {
    const d = this.dashboardData();
    if (d) return d.mesasTotales;
    return this.mesas().length;
  });

  readonly mesasOcupadas = computed(() => {
    const d = this.dashboardData();
    if (d) return d.mesasOcupadas;
    return this.mesas().filter((m) => m.estado === 'OCUPADA').length;
  });

  readonly mesasLibres = computed(() => {
    const d = this.dashboardData();
    if (d) return d.mesasLibres;
    return this.mesas().filter((m) => m.estado === 'LIBRE').length;
  });

  readonly porcentajeOcupacion = computed(() => {
    const total = this.totalMesas();
    if (total === 0) return 0;
    return Math.round((this.mesasOcupadas() / total) * 100);
  });

  readonly pedidosActivos = computed(() => {
    const d = this.dashboardData();
    if (d) return d.pedidosActivos;
    return this.pedidos().filter((p) =>
      ['RECIBIDO', 'EN_PREPARACION', 'LISTO', 'SERVIDO'].includes(p.estado)
    ).length;
  });

  readonly pedidosEnCocina = computed(() => {
    const d = this.dashboardData();
    if (d) return d.pedidosEnCocina;
    return this.pedidos().filter((p) => p.estado === 'EN_PREPARACION').length;
  });

  readonly pedidosListos = computed(() => {
    const d = this.dashboardData();
    if (d) return d.pedidosListos;
    return this.pedidos().filter((p) => p.estado === 'LISTO').length;
  });

  readonly ventasHoyMonto = computed(() => {
    return this.dashboardData()?.ventasHoyMonto || 0;
  });

  readonly ventasHoyCantidad = computed(() => {
    return this.dashboardData()?.ventasHoyCantidad || 0;
  });

  readonly insumosCriticos = computed(() => {
    const d = this.dashboardData();
    if (d) return d.insumosBajoMinimo;
    return this.alertasInsumosCount();
  });

  // Pedidos Recientes Ordenados Cronológicamente
  readonly pedidosRecientes = computed(() => {
    const list = [...this.pedidos()];
    list.sort((a, b) => new Date(b.fechaHora).getTime() - new Date(a.fechaHora).getTime());
    return list.slice(0, 7);
  });

  // Distribución de pedidos por estado para el gráfico
  readonly distribucionPedidos = computed(() => {
    const list = this.pedidos();
    const total = list.length || 1;
    const estados: Record<EstadoPedido, number> = {
      RECIBIDO: 0,
      EN_PREPARACION: 0,
      LISTO: 0,
      SERVIDO: 0,
      PAGADO: 0,
      CANCELADO: 0
    };

    for (const p of list) {
      if (estados[p.estado] !== undefined) {
        estados[p.estado]++;
      }
    }

    return [
      {
        estado: 'RECIBIDO' as EstadoPedido,
        label: 'Recibidos',
        count: estados.RECIBIDO,
        pct: Math.round((estados.RECIBIDO / total) * 100),
        colorClass: 'bar-recibido'
      },
      {
        estado: 'EN_PREPARACION' as EstadoPedido,
        label: 'En Preparación',
        count: estados.EN_PREPARACION,
        pct: Math.round((estados.EN_PREPARACION / total) * 100),
        colorClass: 'bar-preparacion'
      },
      {
        estado: 'LISTO' as EstadoPedido,
        label: 'Listos para Servir',
        count: estados.LISTO,
        pct: Math.round((estados.LISTO / total) * 100),
        colorClass: 'bar-listo'
      },
      {
        estado: 'SERVIDO' as EstadoPedido,
        label: 'Servidos en Mesa',
        count: estados.SERVIDO,
        pct: Math.round((estados.SERVIDO / total) * 100),
        colorClass: 'bar-servido'
      },
      {
        estado: 'PAGADO' as EstadoPedido,
        label: 'Pagados / Cobrados',
        count: estados.PAGADO,
        pct: Math.round((estados.PAGADO / total) * 100),
        colorClass: 'bar-pagado'
      }
    ];
  });

  ngOnInit(): void {
    this.cargarDashboard();
  }

  cargarDashboard(): void {
    this.isLoading.set(true);

    // 1. Cargar Dashboard de Reportes si es Admin o Cajero
    if (this.isAdmin() || this.isCajero()) {
      this.reporteService.getDashboard().subscribe({
        next: (d) => this.dashboardData.set(d),
        error: () => this.dashboardData.set(null)
      });
    }

    // 2. Cargar Pedidos para todos los roles
    this.pedidoService.listarPedidos().subscribe({
      next: (peds: PedidoResponse[]) => this.pedidos.set(peds),
      error: () => this.pedidos.set([])
    });

    // 3. Cargar Mesas si es Mesero
    if (this.isMesero()) {
      this.mesaService.getMesas().subscribe({
        next: (m) => this.mesas.set(m),
        error: () => this.mesas.set([])
      });
    }

    // 4. Cargar Alertas de Insumos si es Cocinero
    if (this.isCocinero()) {
      this.inventarioService.getAlertas().subscribe({
        next: (alerts) => this.alertasInsumosCount.set(alerts.length),
        error: () => this.alertasInsumosCount.set(0)
      });
    }

    this.isLoading.set(false);
  }

  getEstadoClass(estado: EstadoPedido): string {
    switch (estado) {
      case 'RECIBIDO':
        return 'badge-recibido';
      case 'EN_PREPARACION':
        return 'badge-preparacion';
      case 'LISTO':
        return 'badge-listo';
      case 'SERVIDO':
        return 'badge-servido';
      case 'PAGADO':
        return 'badge-pagado';
      case 'CANCELADO':
        return 'badge-cancelado';
      default:
        return '';
    }
  }

  getTurnoBadgeClass(turno: string): string {
    switch (turno) {
      case 'MANANA':
        return 'badge-turno-manana';
      case 'TARDE':
        return 'badge-turno-tarde';
      case 'NOCHE':
        return 'badge-turno-noche';
      default:
        return '';
    }
  }
}
