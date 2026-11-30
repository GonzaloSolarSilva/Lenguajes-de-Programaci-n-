import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReporteService } from '../../core/services/reporte.service';
import { PagoService } from '../../core/services/pago.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { DashboardResponse, VentaResumenDto } from '../../core/models/reporte.model';
import { MetodoPago, PagoResponse } from '../../core/models/pago.model';
import { Turno } from '../../core/models/pedido.model';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reportes.component.html',
  styleUrl: './reportes.component.css'
})
export class ReportesComponent implements OnInit {
  private readonly reporteService = inject(ReporteService);
  private readonly pagoService = inject(PagoService);
  readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);

  // Rango de Fechas
  readonly fechaDesde = signal<string>(this.obtenerFechaInicioMes());
  readonly fechaHasta = signal<string>(this.obtenerFechaHoy());

  // Estado de Carga y Datos
  readonly ventas = signal<VentaResumenDto[]>([]);
  readonly pagos = signal<PagoResponse[]>([]);
  readonly dashboard = signal<DashboardResponse | null>(null);
  readonly isLoadingVentas = signal(false);
  readonly isLoadingPagos = signal(false);

  // Filtros
  readonly filtroTurno = signal<Turno | 'TODOS'>('TODOS');
  readonly filtroMetodoPago = signal<MetodoPago | 'TODOS'>('TODOS');
  readonly searchProducto = signal<string>('');

  // Roles y Permisos
  readonly currentRole = this.authService.currentRole;
  readonly isAdmin = computed(() => this.authService.hasRole('ADMINISTRADOR'));
  readonly isCajero = computed(() => this.authService.hasRole('CAJERO'));

  // Métricas Calculadas sobre Ventas
  readonly totalIngresosVentas = computed(() =>
    this.ventas().reduce((acc, v) => acc + Number(v.montoVendido || 0), 0)
  );

  readonly totalUnidadesVendidas = computed(() =>
    this.ventas().reduce((acc, v) => acc + Number(v.unidadesVendidas || 0), 0)
  );

  readonly productoMasVendido = computed(() => {
    const list = this.ventas();
    if (list.length === 0) return null;
    // Agrupar por producto si aparece en varios turnos
    const agrupado: Record<string, { unidades: number; monto: number }> = {};
    for (const v of list) {
      if (!agrupado[v.producto]) {
        agrupado[v.producto] = { unidades: 0, monto: 0 };
      }
      agrupado[v.producto].unidades += Number(v.unidadesVendidas);
      agrupado[v.producto].monto += Number(v.montoVendido);
    }
    let topProd = '';
    let maxUnidades = -1;
    let maxMonto = 0;
    for (const [prod, datos] of Object.entries(agrupado)) {
      if (datos.unidades > maxUnidades) {
        maxUnidades = datos.unidades;
        maxMonto = datos.monto;
        topProd = prod;
      }
    }
    return topProd ? { nombre: topProd, unidades: maxUnidades, monto: maxMonto } : null;
  });

  // Ventas agrupadas por turno
  readonly resumenPorTurno = computed(() => {
    const turnos: Record<Turno, { unidades: number; monto: number }> = {
      MANANA: { unidades: 0, monto: 0 },
      TARDE: { unidades: 0, monto: 0 },
      NOCHE: { unidades: 0, monto: 0 }
    };
    for (const v of this.ventas()) {
      if (turnos[v.turno]) {
        turnos[v.turno].unidades += Number(v.unidadesVendidas);
        turnos[v.turno].monto += Number(v.montoVendido);
      }
    }
    const totalMonto = this.totalIngresosVentas() || 1;
    return [
      {
        turno: 'MANANA' as Turno,
        etiqueta: 'Turno Mañana',
        ...turnos.MANANA,
        porcentaje: Number(((turnos.MANANA.monto / totalMonto) * 100).toFixed(1))
      },
      {
        turno: 'TARDE' as Turno,
        etiqueta: 'Turno Tarde',
        ...turnos.TARDE,
        porcentaje: Number(((turnos.TARDE.monto / totalMonto) * 100).toFixed(1))
      },
      {
        turno: 'NOCHE' as Turno,
        etiqueta: 'Turno Noche',
        ...turnos.NOCHE,
        porcentaje: Number(((turnos.NOCHE.monto / totalMonto) * 100).toFixed(1))
      }
    ];
  });

  // Pagos filtrados por el rango de fechas seleccionado
  readonly pagosEnRango = computed(() => {
    const desde = new Date(this.fechaDesde() + 'T00:00:00');
    const hasta = new Date(this.fechaHasta() + 'T23:59:59');

    return this.pagos().filter((p) => {
      const fechaPago = new Date(p.fechaHora);
      return fechaPago >= desde && fechaPago <= hasta;
    });
  });

  // Resumen por Método de Pago
  readonly resumenPorMetodoPago = computed(() => {
    const list = this.pagosEnRango();
    const metodos: Record<MetodoPago, { cantidad: number; total: number }> = {
      EFECTIVO: { cantidad: 0, total: 0 },
      TARJETA: { cantidad: 0, total: 0 },
      YAPE_PLIN: { cantidad: 0, total: 0 }
    };

    for (const p of list) {
      if (metodos[p.metodoPago]) {
        metodos[p.metodoPago].cantidad++;
        metodos[p.metodoPago].total += Number(p.monto);
      }
    }

    const granTotal = Object.values(metodos).reduce((acc, m) => acc + m.total, 0) || 1;

    return [
      {
        metodo: 'EFECTIVO' as MetodoPago,
        etiqueta: 'Efectivo',
        ...metodos.EFECTIVO,
        porcentaje: Number(((metodos.EFECTIVO.total / granTotal) * 100).toFixed(1))
      },
      {
        metodo: 'TARJETA' as MetodoPago,
        etiqueta: 'Tarjeta Débito/Crédito',
        ...metodos.TARJETA,
        porcentaje: Number(((metodos.TARJETA.total / granTotal) * 100).toFixed(1))
      },
      {
        metodo: 'YAPE_PLIN' as MetodoPago,
        etiqueta: 'Billetera Digital (Yape / Plin)',
        ...metodos.YAPE_PLIN,
        porcentaje: Number(((metodos.YAPE_PLIN.total / granTotal) * 100).toFixed(1))
      }
    ];
  });

  readonly totalRecaudadoPagos = computed(() =>
    this.pagosEnRango().reduce((acc, p) => acc + Number(p.monto), 0)
  );

  // Ventas filtradas para la tabla
  readonly ventasFiltradas = computed(() => {
    let list = this.ventas();
    const turno = this.filtroTurno();
    if (turno !== 'TODOS') {
      list = list.filter((v) => v.turno === turno);
    }
    const query = this.searchProducto().toLowerCase().trim();
    if (query) {
      list = list.filter((v) => v.producto.toLowerCase().includes(query));
    }
    return list;
  });

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    if (this.isAdmin()) {
      this.consultarReporteVentas();
    }
    this.consultarPagos();
    this.consultarDashboard();
  }

  consultarReporteVentas(): void {
    const desde = this.fechaDesde();
    const hasta = this.fechaHasta();

    if (!desde || !hasta) {
      this.notificationService.warning('Selecciona ambas fechas para consultar el reporte.');
      return;
    }
    if (desde > hasta) {
      this.notificationService.warning('La fecha inicial no puede ser posterior a la fecha final.');
      return;
    }

    this.isLoadingVentas.set(true);
    this.reporteService.getVentas(desde, hasta).subscribe({
      next: (data) => {
        this.ventas.set(data);
        this.isLoadingVentas.set(false);
      },
      error: (err) => {
        this.isLoadingVentas.set(false);
        this.notificationService.error(
          err?.error?.mensaje || 'No se pudo generar el reporte de ventas por turno.',
          'Error en Reporte'
        );
      }
    });
  }

  consultarPagos(): void {
    this.isLoadingPagos.set(true);
    this.pagoService.getPagos().subscribe({
      next: (data) => {
        this.pagos.set(data);
        this.isLoadingPagos.set(false);
      },
      error: () => {
        this.isLoadingPagos.set(false);
      }
    });
  }

  consultarDashboard(): void {
    this.reporteService.getDashboard().subscribe({
      next: (dash) => this.dashboard.set(dash),
      error: () => this.dashboard.set(null)
    });
  }

  setRangoRapido(tipo: 'hoy' | '7dias' | 'mes' | 'historico'): void {
    const hoy = new Date();
    const formatDate = (d: Date) => d.toISOString().split('T')[0];

    const hastaStr = formatDate(hoy);
    let desdeStr = hastaStr;

    if (tipo === 'hoy') {
      desdeStr = hastaStr;
    } else if (tipo === '7dias') {
      const d = new Date(hoy);
      d.setDate(d.getDate() - 7);
      desdeStr = formatDate(d);
    } else if (tipo === 'mes') {
      desdeStr = this.obtenerFechaInicioMes();
    } else if (tipo === 'historico') {
      desdeStr = '2026-01-01';
    }

    this.fechaDesde.set(desdeStr);
    this.fechaHasta.set(hastaStr);

    if (this.isAdmin()) {
      this.consultarReporteVentas();
    }
  }

  getMetodoBadgeClass(metodo: MetodoPago): string {
    switch (metodo) {
      case 'EFECTIVO':
        return 'badge-efectivo';
      case 'TARJETA':
        return 'badge-tarjeta';
      case 'YAPE_PLIN':
        return 'badge-yape';
      default:
        return '';
    }
  }

  private obtenerFechaHoy(): string {
    return new Date().toISOString().split('T')[0];
  }

  private obtenerFechaInicioMes(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}-01`;
  }
}
