import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { InventarioService } from './inventario.service';
import { environment } from '../../../environments/environment';
import { InsumoResponse, RecetaResponse } from '../models/inventario.model';

describe('InventarioService', () => {
  let service: InventarioService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        InventarioService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(InventarioService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getInsumos should fetch all insumos from /api/insumos', () => {
    const mockInsumos: InsumoResponse[] = [
      { idInsumo: 1, nombre: 'Pescado', unidadMedida: 'kg', stockActual: 20, stockMinimo: 3, bajoMinimo: false },
      { idInsumo: 2, nombre: 'Limón', unidadMedida: 'kg', stockActual: 1.5, stockMinimo: 2, bajoMinimo: true }
    ];

    service.getInsumos().subscribe((res) => {
      expect(res.length).toBe(2);
      expect(res[0].nombre).toBe('Pescado');
      expect(res[1].bajoMinimo).toBe(true);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/insumos`);
    expect(req.request.method).toBe('GET');
    req.flush(mockInsumos);
  });

  it('getAlertas should fetch under-minimum insumos from /api/insumos/alertas', () => {
    const mockAlertas: InsumoResponse[] = [
      { idInsumo: 2, nombre: 'Limón', unidadMedida: 'kg', stockActual: 1.5, stockMinimo: 2, bajoMinimo: true }
    ];

    service.getAlertas().subscribe((res) => {
      expect(res.length).toBe(1);
      expect(res[0].idInsumo).toBe(2);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/insumos/alertas`);
    expect(req.request.method).toBe('GET');
    req.flush(mockAlertas);
  });

  it('reponerStock should POST quantity to /api/insumos/:id/reposicion', () => {
    const mockUpdated: InsumoResponse = {
      idInsumo: 1,
      nombre: 'Pescado',
      unidadMedida: 'kg',
      stockActual: 30,
      stockMinimo: 3,
      bajoMinimo: false
    };

    service.reponerStock(1, 10).subscribe((res) => {
      expect(res.stockActual).toBe(30);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/insumos/1/reposicion`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ cantidad: 10 });
    req.flush(mockUpdated);
  });

  it('getRecetaPorProducto should fetch recipe items from /api/productos/:id/receta', () => {
    const mockReceta: RecetaResponse[] = [
      {
        idProducto: 1,
        nombreProducto: 'Ceviche clásico',
        idInsumo: 1,
        nombreInsumo: 'Pescado',
        unidadMedida: 'kg',
        cantidad: 0.25
      }
    ];

    service.getRecetaPorProducto(1).subscribe((res) => {
      expect(res.length).toBe(1);
      expect(res[0].nombreInsumo).toBe('Pescado');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/productos/1/receta`);
    expect(req.request.method).toBe('GET');
    req.flush(mockReceta);
  });
});
