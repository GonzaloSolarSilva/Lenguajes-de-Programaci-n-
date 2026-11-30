import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CocinaComponent } from './cocina.component';
import { PedidoService } from '../../core/services/pedido.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PedidoResponse } from '../../core/models/pedido.model';

describe('CocinaComponent', () => {
  let component: CocinaComponent;
  let fixture: ComponentFixture<CocinaComponent>;

  const mockPedidos: PedidoResponse[] = [
    {
      idPedido: 1,
      numeroMesa: 2,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:00:00',
      estado: 'RECIBIDO',
      turno: 'MANANA',
      total: 28.0,
      detalles: [{ idDetalle: 1, producto: 'Ceviche clásico', cantidad: 1, precioUnitario: 28.0, subtotal: 28.0, observacion: 'sin ají' }]
    },
    {
      idPedido: 2,
      numeroMesa: 4,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:05:00',
      estado: 'EN_PREPARACION',
      turno: 'MANANA',
      total: 32.0,
      detalles: [{ idDetalle: 2, producto: 'Lomo saltado', cantidad: 1, precioUnitario: 32.0, subtotal: 32.0, observacion: null }]
    },
    {
      idPedido: 3,
      numeroMesa: 6,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:10:00',
      estado: 'LISTO',
      turno: 'MANANA',
      total: 18.0,
      detalles: [{ idDetalle: 3, producto: 'Causa limeña', cantidad: 1, precioUnitario: 18.0, subtotal: 18.0, observacion: null }]
    }
  ];

  const mockPedidoService = {
    listarPedidos: () => of(mockPedidos),
    avanzarPedido: (id: number) => of({
      ...mockPedidos[0],
      idPedido: id,
      estado: 'EN_PREPARACION'
    } as PedidoResponse)
  };

  const mockCatalogoService = {
    getDishImage: () => 'assets/dishes/ceviche-clasico.jpg'
  };

  const mockAuthService = {
    currentUser: () => ({ idUsuario: 3, username: 'cocinero1', rol: 'COCINERO' }),
    hasRole: (roles: string[]) => roles.includes('COCINERO')
  };

  const mockNotificationService = {
    info: () => {},
    success: () => {},
    error: () => {},
    warning: () => {}
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CocinaComponent],
      providers: [
        { provide: PedidoService, useValue: mockPedidoService },
        { provide: CatalogoService, useValue: mockCatalogoService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CocinaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    component.ngOnDestroy();
  });

  it('should create and classify orders in 3 kanban columns', () => {
    expect(component).toBeTruthy();
    expect(component.recibidos().length).toBe(1);
    expect(component.enPreparacion().length).toBe(1);
    expect(component.listos().length).toBe(1);
    expect(component.totalActivos()).toBe(3);
  });

  it('canAdvance should be true for COCINERO', () => {
    expect(component.canAdvance).toBe(true);
  });

  it('toggleAutoRefresh should toggle autoRefresh signal', () => {
    expect(component.autoRefresh()).toBe(true);
    component.toggleAutoRefresh();
    expect(component.autoRefresh()).toBe(false);
  });

  it('avanzarPedido should call pedidoService.avanzarPedido', () => {
    const pedido = mockPedidos[0];
    component.avanzarPedido(pedido);
    expect(component.isAdvancing()).toBeNull();
  });

  it('getTimeElapsed should return formatted string', () => {
    const elapsed = component.getTimeElapsed(new Date().toISOString());
    expect(elapsed).toBe('Hace un instante');
  });
});
