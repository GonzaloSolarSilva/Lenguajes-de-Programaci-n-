import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PagoService } from './pago.service';
import { environment } from '../../../environments/environment';
import { PagoResponse } from '../models/pago.model';

describe('PagoService', () => {
  let service: PagoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PagoService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(PagoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getPagos should fetch payment list with query parameters', () => {
    const mockPagos: PagoResponse[] = [
      {
        idPago: 1,
        idPedido: 10,
        idCajero: 4,
        cajero: 'Ana Torres',
        metodoPago: 'EFECTIVO',
        monto: 54.0,
        fechaHora: '2026-11-30T10:00:00'
      }
    ];

    service.getPagos(4, 'EFECTIVO').subscribe((res) => {
      expect(res.length).toBe(1);
      expect(res[0].idPago).toBe(1);
      expect(res[0].metodoPago).toBe('EFECTIVO');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/pagos?idCajero=4&metodoPago=EFECTIVO`);
    expect(req.request.method).toBe('GET');
    req.flush(mockPagos);
  });

  it('registrarPago should POST to /api/pedidos/:id/pago', () => {
    const mockPago: PagoResponse = {
      idPago: 2,
      idPedido: 15,
      idCajero: 4,
      cajero: 'Ana Torres',
      metodoPago: 'TARJETA',
      monto: 85.0,
      fechaHora: '2026-11-30T10:15:00'
    };

    service.registrarPago(15, { idCajero: 4, metodoPago: 'TARJETA' }).subscribe((res) => {
      expect(res.idPago).toBe(2);
      expect(res.monto).toBe(85.0);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/pedidos/15/pago`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ idCajero: 4, metodoPago: 'TARJETA' });
    req.flush(mockPago);
  });
});
