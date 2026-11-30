import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CajaComponent } from './caja.component';
import { PedidoService } from '../../core/services/pedido.service';
import { PagoService } from '../../core/services/pago.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PedidoResponse } from '../../core/models/pedido.model';
import { PagoResponse } from '../../core/models/pago.model';

describe('CajaComponent', () => {
  let component: CajaComponent;
  let fixture: ComponentFixture<CajaComponent>;

  const mockPedidos: PedidoResponse[] = [
    {
      idPedido: 10,
      numeroMesa: 3,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:00:00',
      estado: 'SERVIDO',
      turno: 'MANANA',
      total: 50.0,
      detalles: [{ idDetalle: 1, producto: 'Lomo saltado', cantidad: 1, precioUnitario: 50.0, subtotal: 50.0, observacion: null }]
    },
    {
      idPedido: 11,
      numeroMesa: 5,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:10:00',
      estado: 'EN_PREPARACION',
      turno: 'MANANA',
      total: 28.0,
      detalles: []
    }
  ];

  const mockPagos: PagoResponse[] = [
    {
      idPago: 1,
      idPedido: 9,
      idCajero: 4,
      cajero: 'Ana Torres',
      metodoPago: 'EFECTIVO',
      monto: 100.0,
      fechaHora: '2026-11-30T09:45:00'
    },
    {
      idPago: 2,
      idPedido: 8,
      idCajero: 4,
      cajero: 'Ana Torres',
      metodoPago: 'TARJETA',
      monto: 60.0,
      fechaHora: '2026-11-30T09:30:00'
    }
  ];

  const mockPedidoService = {
    listarPedidos: () => of(mockPedidos)
  };

  const mockPagoService = {
    getPagos: () => of(mockPagos),
    registrarPago: (idPedido: number, req: any) => of({
      idPago: 3,
      idPedido,
      idCajero: req.idCajero,
      cajero: 'Ana Torres',
      metodoPago: req.metodoPago,
      monto: 50.0,
      fechaHora: '2026-11-30T10:30:00'
    } as PagoResponse)
  };

  const mockCatalogoService = {
    getDishImage: () => 'assets/dishes/lomo-saltado.jpg'
  };

  const mockAuthService = {
    currentUser: () => ({ idUsuario: 4, username: 'cajero1', rol: 'CAJERO' }),
    currentUserName: () => 'Ana Torres',
    hasRole: (roles: string[]) => roles.includes('CAJERO')
  };

  const mockNotificationService = {
    info: () => {},
    success: () => {},
    error: () => {},
    warning: () => {}
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CajaComponent],
      providers: [
        { provide: PedidoService, useValue: mockPedidoService },
        { provide: PagoService, useValue: mockPagoService },
        { provide: CatalogoService, useValue: mockCatalogoService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CajaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load orders to pay (SERVIDO) and payment history', () => {
    expect(component).toBeTruthy();
    expect(component.pedidosPorCobrar().length).toBe(1);
    expect(component.pedidosPorCobrar()[0].idPedido).toBe(10);
    expect(component.pagos().length).toBe(2);
    expect(component.totalRecaudado()).toBe(160.0);
  });

  it('canManageCaja should be true for CAJERO', () => {
    expect(component.canManageCaja).toBe(true);
  });

  it('iniciarCobro should setup checkout modal for SERVIDO order', () => {
    const pedido = mockPedidos[0]; // SERVIDO
    component.iniciarCobro(pedido);
    expect(component.selectedPedido()).toEqual(pedido);
    expect(component.selectedMetodo()).toBe('EFECTIVO');
    expect(component.montoRecibido()).toBe(50.0);
  });

  it('should compute vuelto correctly for cash', () => {
    const pedido = mockPedidos[0]; // total 50.0
    component.iniciarCobro(pedido);

    component.montoRecibido.set(100.0);
    expect(component.vuelto()).toBe(50.0);
    expect(component.isEfectivoValido()).toBe(true);

    component.montoRecibido.set(40.0);
    expect(component.vuelto()).toBe(-10.0);
    expect(component.isEfectivoValido()).toBe(false);
  });

  it('confirmarPago should call pagoService.registrarPago and open success modal', () => {
    const pedido = mockPedidos[0];
    component.iniciarCobro(pedido);
    component.confirmarPago();

    expect(component.pagoSuccessModal()).toBeTruthy();
    expect(component.pagoSuccessModal()?.idPago).toBe(3);
    expect(component.selectedPedido()).toBeNull();
  });

  it('should filter payment history by method', () => {
    component.filtroMetodoHistorial.set('EFECTIVO');
    const filtered = component.pagosFiltrados();
    expect(filtered.length).toBe(1);
    expect(filtered[0].metodoPago).toBe('EFECTIVO');
  });
});
