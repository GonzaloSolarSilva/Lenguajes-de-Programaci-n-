import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { InicioComponent } from './inicio.component';
import { AuthService } from '../../core/services/auth.service';
import { ReporteService } from '../../core/services/reporte.service';
import { PedidoService } from '../../core/services/pedido.service';
import { MesaService } from '../../core/services/mesa.service';
import { InventarioService } from '../../core/services/inventario.service';
import { DashboardResponse } from '../../core/models/reporte.model';
import { PedidoResponse } from '../../core/models/pedido.model';
import { MesaResponse } from '../../core/models/mesa.model';

describe('InicioComponent', () => {
  let component: InicioComponent;
  let fixture: ComponentFixture<InicioComponent>;

  const mockDashboard: DashboardResponse = {
    mesasTotales: 18,
    mesasOcupadas: 6,
    mesasLibres: 12,
    pedidosActivos: 4,
    pedidosEnCocina: 2,
    pedidosListos: 1,
    ventasHoyCantidad: 8,
    ventasHoyMonto: 380.0,
    insumosBajoMinimo: 2
  };

  const mockPedidos: PedidoResponse[] = [
    {
      idPedido: 101,
      numeroMesa: 2,
      mesero: 'Carlos Quispe',
      cliente: 'Juan Perez',
      fechaHora: '2026-11-30T10:15:00',
      estado: 'RECIBIDO',
      turno: 'MANANA',
      total: 56.0,
      detalles: [{ idDetalle: 1, producto: 'Ceviche clásico', cantidad: 2, precioUnitario: 28.0, subtotal: 56.0, observacion: null }]
    },
    {
      idPedido: 102,
      numeroMesa: 5,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:30:00',
      estado: 'EN_PREPARACION',
      turno: 'MANANA',
      total: 32.0,
      detalles: []
    },
    {
      idPedido: 103,
      numeroMesa: 7,
      mesero: 'Lucía Rojas',
      cliente: null,
      fechaHora: '2026-11-30T10:45:00',
      estado: 'PAGADO',
      turno: 'MANANA',
      total: 45.0,
      detalles: []
    }
  ];

  const mockMesas: MesaResponse[] = [
    { idMesa: 1, numero: 1, capacidad: 4, estado: 'LIBRE' },
    { idMesa: 2, numero: 2, capacidad: 4, estado: 'OCUPADA' }
  ];

  const mockReporteService = {
    getDashboard: () => of(mockDashboard)
  };

  const mockPedidoService = {
    listarPedidos: () => of(mockPedidos)
  };

  const mockMesaService = {
    getMesas: () => of(mockMesas)
  };

  const mockInventarioService = {
    getAlertas: () => of([])
  };

  const mockAuthService = {
    currentUser: () => ({ idUsuario: 5, username: 'admin', rol: 'ADMINISTRADOR', turno: 'MANANA' }),
    currentRole: () => 'ADMINISTRADOR',
    currentUserName: () => 'Admin Sabor Criollo',
    hasRole: (roles: string | string[]) => {
      const r = Array.isArray(roles) ? roles : [roles];
      return r.includes('ADMINISTRADOR');
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InicioComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: mockAuthService },
        { provide: ReporteService, useValue: mockReporteService },
        { provide: PedidoService, useValue: mockPedidoService },
        { provide: MesaService, useValue: mockMesaService },
        { provide: InventarioService, useValue: mockInventarioService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(InicioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and display dashboard indicators', () => {
    expect(component).toBeTruthy();
    expect(component.totalMesas()).toBe(18);
    expect(component.mesasOcupadas()).toBe(6);
    expect(component.mesasLibres()).toBe(12);
    expect(component.porcentajeOcupacion()).toBe(33);
    expect(component.ventasHoyMonto()).toBe(380.0);
    expect(component.insumosCriticos()).toBe(2);
  });

  it('should calculate order distribution for chart', () => {
    const dist = component.distribucionPedidos();
    const recibido = dist.find((d) => d.estado === 'RECIBIDO');
    const preparacion = dist.find((d) => d.estado === 'EN_PREPARACION');
    const pagado = dist.find((d) => d.estado === 'PAGADO');

    expect(recibido?.count).toBe(1);
    expect(preparacion?.count).toBe(1);
    expect(pagado?.count).toBe(1);
  });

  it('should list recent orders sorted by date descending', () => {
    const recientes = component.pedidosRecientes();
    expect(recientes.length).toBe(3);
    expect(recientes[0].idPedido).toBe(103); // latest
    expect(recientes[2].idPedido).toBe(101); // earliest
  });

  it('should list available modules for the user role', () => {
    const mods = component.availableModules();
    expect(mods.length).toBeGreaterThan(0);
    expect(mods.some((m) => m.route === '/inventario')).toBe(true);
    expect(mods.some((m) => m.route === '/reportes')).toBe(true);
  });
});
