import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { PedidosComponent } from './pedidos.component';
import { PedidoService } from '../../core/services/pedido.service';
import { MesaService } from '../../core/services/mesa.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PedidoResponse } from '../../core/models/pedido.model';
import { MesaResponse } from '../../core/models/mesa.model';

describe('PedidosComponent', () => {
  let component: PedidosComponent;
  let fixture: ComponentFixture<PedidosComponent>;

  const mockPedidos: PedidoResponse[] = [
    {
      idPedido: 1,
      numeroMesa: 5,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:00:00',
      estado: 'RECIBIDO',
      turno: 'MANANA',
      total: 28.0,
      detalles: []
    },
    {
      idPedido: 2,
      numeroMesa: 8,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:15:00',
      estado: 'EN_PREPARACION',
      turno: 'MANANA',
      total: 60.0,
      detalles: []
    }
  ];

  const mockMesas: MesaResponse[] = [
    { idMesa: 1, numero: 1, capacidad: 4, estado: 'LIBRE' },
    { idMesa: 2, numero: 2, capacidad: 4, estado: 'OCUPADA' }
  ];

  const mockPedidoService = {
    listarPedidos: () => of(mockPedidos),
    crearPedido: () => of({
      idPedido: 3,
      numeroMesa: 1,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:30:00',
      estado: 'RECIBIDO',
      turno: 'MANANA',
      total: 0,
      detalles: []
    } as PedidoResponse)
  };

  const mockMesaService = {
    getMesas: () => of(mockMesas)
  };

  const mockAuthService = {
    currentUser: () => ({ idUsuario: 1, username: 'mesero1', rol: 'MESERO' }),
    currentUserName: () => 'Carlos Quispe',
    currentRole: () => 'MESERO',
    hasRole: (roles: string[]) => roles.includes('MESERO')
  };

  const mockNotificationService = {
    success: () => {},
    error: () => {},
    warning: () => {},
    info: () => {}
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PedidosComponent],
      providers: [
        { provide: PedidoService, useValue: mockPedidoService },
        { provide: MesaService, useValue: mockMesaService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PedidosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load orders sorted with newest first', () => {
    expect(component).toBeTruthy();
    expect(component.pedidos().length).toBe(2);
    expect(component.pedidos()[0].idPedido).toBe(2);
    expect(component.pedidos()[1].idPedido).toBe(1);
  });

  it('should filter orders by state', () => {
    component.selectedEstado.set('RECIBIDO');
    const filtered = component.filteredPedidos();
    expect(filtered.length).toBe(1);
    expect(filtered[0].idPedido).toBe(1);
  });

  it('should filter orders by table search query', () => {
    component.searchTerm.set('8');
    const filtered = component.filteredPedidos();
    expect(filtered.length).toBe(1);
    expect(filtered[0].numeroMesa).toBe(8);
  });

  it('openNewOrderDialog should fetch free tables and preselect the first', () => {
    component.openNewOrderDialog();
    expect(component.showNewOrderModal()).toBe(true);
    expect(component.mesasLibres().length).toBe(1);
    expect(component.selectedMesaId()).toBe(1);
  });

  it('closeNewOrderDialog should reset modal state', () => {
    component.openNewOrderDialog();
    component.closeNewOrderDialog();
    expect(component.showNewOrderModal()).toBe(false);
    expect(component.selectedMesaId()).toBeNull();
  });
});
