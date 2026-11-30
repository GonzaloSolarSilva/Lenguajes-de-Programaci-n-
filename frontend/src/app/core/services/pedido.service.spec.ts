import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PedidoService } from './pedido.service';
import { environment } from '../../../environments/environment';
import { PedidoResponse } from '../models/pedido.model';

describe('PedidoService', () => {
  let service: PedidoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PedidoService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(PedidoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('crearPedido should POST to /api/pedidos', () => {
    const mockPedido: PedidoResponse = {
      idPedido: 10,
      numeroMesa: 3,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:00:00',
      estado: 'RECIBIDO',
      turno: 'MANANA',
      total: 0,
      detalles: []
    };

    service.crearPedido({ idMesa: 3, idMesero: 1 }).subscribe((res) => {
      expect(res.idPedido).toBe(10);
      expect(res.numeroMesa).toBe(3);
      expect(res.estado).toBe('RECIBIDO');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/pedidos`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ idMesa: 3, idMesero: 1 });
    req.flush(mockPedido);
  });

  it('getPedidoActivoPorMesa should GET /api/pedidos/mesa/:idMesa/activo', () => {
    const mockPedido: PedidoResponse = {
      idPedido: 11,
      numeroMesa: 2,
      mesero: 'Carlos Quispe',
      cliente: null,
      fechaHora: '2026-11-30T10:00:00',
      estado: 'RECIBIDO',
      turno: 'MANANA',
      total: 28.00,
      detalles: []
    };

    service.getPedidoActivoPorMesa(2).subscribe((res) => {
      expect(res.idPedido).toBe(11);
      expect(res.numeroMesa).toBe(2);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/pedidos/mesa/2/activo`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPedido);
  });
});
