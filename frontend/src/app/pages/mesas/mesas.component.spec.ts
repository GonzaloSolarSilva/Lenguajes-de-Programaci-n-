import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { MesasComponent } from './mesas.component';
import { MesaService } from '../../core/services/mesa.service';
import { PedidoService } from '../../core/services/pedido.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { MesaResponse } from '../../core/models/mesa.model';
import { PedidoResponse } from '../../core/models/pedido.model';

describe('MesasComponent', () => {
  let component: MesasComponent;
  let fixture: ComponentFixture<MesasComponent>;

  const mockMesas: MesaResponse[] = [
    { idMesa: 2, numero: 2, capacidad: 4, estado: 'OCUPADA' },
    { idMesa: 1, numero: 1, capacidad: 4, estado: 'LIBRE' },
    { idMesa: 3, numero: 3, capacidad: 6, estado: 'LIBRE' }
  ];

  const mockMesaService = {
    getMesas: () => of(mockMesas),
    getMesa: (id: number) => of(mockMesas.find((m) => m.idMesa === id))
  };

  const mockPedidoService = {
    getPedidoActivoPorMesa: (idMesa: number) => of({
      idPedido: 101,
      numeroMesa: 2,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:00:00',
      estado: 'RECIBIDO',
      turno: 'MANANA',
      total: 50.0,
      detalles: []
    } as PedidoResponse),
    crearPedido: () => of({
      idPedido: 102,
      numeroMesa: 1,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:05:00',
      estado: 'RECIBIDO',
      turno: 'MANANA',
      total: 0,
      detalles: []
    } as PedidoResponse)
  };

  const mockAuthService = {
    currentUser: () => ({ idUsuario: 1, username: 'mesero1', rol: 'MESERO' }),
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
      imports: [MesasComponent],
      providers: [
        { provide: MesaService, useValue: mockMesaService },
        { provide: PedidoService, useValue: mockPedidoService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MesasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    component.ngOnDestroy();
  });

  it('should create and load mesas sorted by numero ascending', () => {
    expect(component).toBeTruthy();
    expect(component.mesas().length).toBe(3);
    expect(component.mesas()[0].numero).toBe(1);
    expect(component.mesas()[1].numero).toBe(2);
    expect(component.mesas()[2].numero).toBe(3);
  });

  it('should calculate metrics properly (total, libres, ocupadas, occupancyRate)', () => {
    const s = component.summary();
    expect(s.total).toBe(3);
    expect(s.libres).toBe(2);
    expect(s.ocupadas).toBe(1);
    expect(component.occupancyRate()).toBe(33); // 1/3 ~ 33%
  });

  it('canOpenOrder should be true for MESERO', () => {
    expect(component.canOpenOrder).toBe(true);
  });

  it('toggleAutoRefresh should toggle the autoRefresh signal', () => {
    expect(component.autoRefresh()).toBe(true);
    component.toggleAutoRefresh();
    expect(component.autoRefresh()).toBe(false);
  });

  it('consultarPedidoActivo should load active order for occupied mesa', () => {
    const mesaOcupada = mockMesas[0]; // mesa #2, OCUPADA
    component.consultarPedidoActivo(mesaOcupada);
    expect(component.activePedido()).toBeTruthy();
    expect(component.activePedido()?.idPedido).toBe(101);
  });
});
