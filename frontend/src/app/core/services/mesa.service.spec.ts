import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { MesaService } from './mesa.service';
import { environment } from '../../../environments/environment';
import { MesaResponse } from '../models/mesa.model';

describe('MesaService', () => {
  let service: MesaService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MesaService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });
    service = TestBed.inject(MesaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getMesas should return list of tables', () => {
    const dummyMesas: MesaResponse[] = [
      { idMesa: 1, numero: 1, capacidad: 4, estado: 'LIBRE' },
      { idMesa: 2, numero: 2, capacidad: 6, estado: 'OCUPADA' }
    ];

    service.getMesas().subscribe((mesas) => {
      expect(mesas.length).toBe(2);
      expect(mesas[0].estado).toBe('LIBRE');
      expect(mesas[1].estado).toBe('OCUPADA');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/mesas`);
    expect(req.request.method).toBe('GET');
    req.flush(dummyMesas);
  });
});
