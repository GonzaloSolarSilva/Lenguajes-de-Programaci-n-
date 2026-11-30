import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ReportesComponent } from './reportes.component';
import { ReporteService } from '../../core/services/reporte.service';
import { PagoService } from '../../core/services/pago.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { DashboardResponse, VentaResumenDto } from '../../core/models/reporte.model';
import { PagoResponse } from '../../core/models/pago.model';

describe('ReportesComponent', () => {
  let component: ReportesComponent;
  let fixture: ComponentFixture<ReportesComponent>;

  const mockVentas: VentaResumenDto[] = [
    {
      turno: 'MANANA',
      producto: 'Ceviche clásico',
      unidadesVendidas: 5,
      montoVendido: 140.0
    },
    {
      turno: 'TARDE',
      producto: 'Lomo saltado',
      unidadesVendidas: 10,
      montoVendido: 320.0
    }
  ];

  const mockPagos: PagoResponse[] = [
    {
      idPago: 1,
      idPedido: 10,
      idCajero: 4,
      cajero: 'Ana Torres',
      metodoPago: 'EFECTIVO',
      monto: 140.0,
      fechaHora: '2026-11-30T10:30:00'
    },
    {
      idPago: 2,
      idPedido: 11,
      idCajero: 4,
      cajero: 'Ana Torres',
      metodoPago: 'TARJETA',
      monto: 320.0,
      fechaHora: '2026-11-30T14:20:00'
    }
  ];

  const mockDashboard: DashboardResponse = {
    mesasTotales: 18,
    mesasOcupadas: 3,
    mesasLibres: 15,
    pedidosActivos: 4,
    pedidosEnCocina: 2,
    pedidosListos: 1,
    ventasHoyCantidad: 2,
    ventasHoyMonto: 460.0,
    insumosBajoMinimo: 0
  };

  const mockReporteService = {
    getVentas: () => of(mockVentas),
    getDashboard: () => of(mockDashboard)
  };

  const mockPagoService = {
    getPagos: () => of(mockPagos)
  };

  const mockAuthService = {
    currentUser: () => ({ idUsuario: 5, username: 'admin', rol: 'ADMINISTRADOR' }),
    currentRole: () => 'ADMINISTRADOR',
    hasRole: (roles: string | string[]) => {
      const r = Array.isArray(roles) ? roles : [roles];
      return r.includes('ADMINISTRADOR');
    }
  };

  const mockNotificationService = {
    success: () => {},
    warning: () => {},
    error: () => {},
    info: () => {}
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportesComponent],
      providers: [
        { provide: ReporteService, useValue: mockReporteService },
        { provide: PagoService, useValue: mockPagoService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ReportesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and calculate sales KPIs', () => {
    expect(component).toBeTruthy();
    expect(component.ventas().length).toBe(2);
    expect(component.totalIngresosVentas()).toBe(460.0);
    expect(component.totalUnidadesVendidas()).toBe(15);
    expect(component.productoMasVendido()?.nombre).toBe('Lomo saltado');
    expect(component.productoMasVendido()?.unidades).toBe(10);
  });

  it('should calculate breakdown by turno', () => {
    const turnos = component.resumenPorTurno();
    const manana = turnos.find((t) => t.turno === 'MANANA');
    const tarde = turnos.find((t) => t.turno === 'TARDE');

    expect(manana?.monto).toBe(140.0);
    expect(tarde?.monto).toBe(320.0);
  });

  it('should calculate breakdown by payment method', () => {
    const metodos = component.resumenPorMetodoPago();
    const efectivo = metodos.find((m) => m.metodo === 'EFECTIVO');
    const tarjeta = metodos.find((m) => m.metodo === 'TARJETA');

    expect(efectivo?.total).toBe(140.0);
    expect(efectivo?.cantidad).toBe(1);
    expect(tarjeta?.total).toBe(320.0);
    expect(tarjeta?.cantidad).toBe(1);
  });

  it('should filter sales table by shift and query', () => {
    component.filtroTurno.set('TARDE');
    expect(component.ventasFiltradas().length).toBe(1);
    expect(component.ventasFiltradas()[0].producto).toBe('Lomo saltado');

    component.filtroTurno.set('TODOS');
    component.searchProducto.set('Ceviche');
    expect(component.ventasFiltradas().length).toBe(1);
    expect(component.ventasFiltradas()[0].producto).toBe('Ceviche clásico');
  });

  it('setRangoRapido should set appropriate date strings', () => {
    component.setRangoRapido('hoy');
    expect(component.fechaDesde()).toBe(component.fechaHasta());

    component.setRangoRapido('historico');
    expect(component.fechaDesde()).toBe('2026-01-01');
  });
});
