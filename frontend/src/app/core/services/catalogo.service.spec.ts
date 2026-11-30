import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CatalogoService } from './catalogo.service';
import { environment } from '../../../environments/environment';
import { CategoriaResponse, ProductoResponse } from '../models/catalogo.model';

describe('CatalogoService', () => {
  let service: CatalogoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CatalogoService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(CatalogoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getProductos should fetch products with query param', () => {
    const dummyProducts: ProductoResponse[] = [
      {
        idProducto: 1,
        nombre: 'Ceviche clásico',
        descripcion: 'Pescado fresco',
        precio: 28.00,
        estacion: 'ENTRADAS',
        idCategoria: 1,
        categoria: 'Entradas',
        disponible: true
      }
    ];

    service.getProductos(true).subscribe((products) => {
      expect(products.length).toBe(1);
      expect(products[0].nombre).toBe('Ceviche clásico');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/productos?soloDisponibles=true`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyProducts);
  });

  it('getDishImage should return mapped asset or default', () => {
    const ceviche: ProductoResponse = {
      idProducto: 1,
      nombre: 'Ceviche clásico',
      descripcion: '',
      precio: 28,
      estacion: 'ENTRADAS',
      idCategoria: 1,
      categoria: 'Entradas',
      disponible: true
    };
    expect(service.getDishImage(ceviche)).toBe('assets/dishes/ceviche-clasico.jpg');
    expect(service.getDishImage('Ceviche clásico')).toBe('assets/dishes/ceviche-clasico.jpg');

    const desconocido: ProductoResponse = {
      idProducto: 99,
      nombre: 'Plato desconocido',
      descripcion: '',
      precio: 10,
      estacion: 'FONDOS',
      idCategoria: 2,
      categoria: 'Otros',
      disponible: true
    };
    expect(service.getDishImage(desconocido)).toBe('assets/dishes/plato-default.svg');
  });
});
