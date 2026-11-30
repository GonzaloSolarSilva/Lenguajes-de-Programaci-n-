import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ReporteService } from './reporte.service';
import { environment } from '../../../environments/environment';
import { DashboardResponse, VentaResumenDto } from '../models/reporte.model';

describe('ReporteService', () => {
  let service: ReporteService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ReporteService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(ReporteService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getDashboard should fetch metrics from /api/reportes/dashboard', () => {
    const mockDash: DashboardResponse = {
      mesasTotales: 18,
      mesasOcupadas: 4,
      mesasLibres: 14,
      pedidosActivos: 5,
      pedidosEnCocina: 2,
      pedidosListos: 1,
      ventasHoyCantidad: 12,
      ventasHoyMonto: 450.5,
      insumosBajoMinimo: 1
    };

    service.getDashboard().subscribe((res) => {
      expect(res.mesasTotales).toBe(18);
      expect(res.ventasHoyMonto).toBe(450.5);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/reportes/dashboard`);
    expect(req.request.method).toBe('GET');
    req.flush(mockDash);
  });

  it('getVentas should fetch sales with date parameters from /api/reportes/ventas', () => {
    const mockVentas: VentaResumenDto[] = [
      {
        turno: 'MANANA',
        producto: 'Ceviche clásico',
        unidadesVendidas: 8,
        montoVendido: 224.0
      }
    ];

    service.getVentas('2026-11-01', '2026-11-30').subscribe((res) => {
      expect(res.length).toBe(1);
      expect(res[0].producto).toBe('Ceviche clásico');
      expect(res[0].turno).toBe('MANANA');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/reportes/ventas?desde=2026-11-01&hasta=2026-11-30`);
    expect(req.request.method).toBe('GET');
    req.flush(mockVentas);
  });
});
