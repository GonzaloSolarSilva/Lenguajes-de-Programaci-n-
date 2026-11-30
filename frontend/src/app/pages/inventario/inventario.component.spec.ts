import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { InventarioComponent } from './inventario.component';
import { InventarioService } from '../../core/services/inventario.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { InsumoResponse, RecetaResponse } from '../../core/models/inventario.model';
import { ProductoResponse } from '../../core/models/catalogo.model';

describe('InventarioComponent', () => {
  let component: InventarioComponent;
  let fixture: ComponentFixture<InventarioComponent>;

  const mockInsumos: InsumoResponse[] = [
    { idInsumo: 1, nombre: 'Pescado', unidadMedida: 'kg', stockActual: 20, stockMinimo: 3, bajoMinimo: false },
    { idInsumo: 2, nombre: 'Limón', unidadMedida: 'kg', stockActual: 1, stockMinimo: 2, bajoMinimo: true },
    { idInsumo: 3, nombre: 'Camote', unidadMedida: 'kg', stockActual: 10, stockMinimo: 2, bajoMinimo: false }
  ];

  const mockProductos: ProductoResponse[] = [
    {
      idProducto: 1,
      nombre: 'Ceviche clásico',
      descripcion: 'Pescado fresco en leche de tigre',
      precio: 28.0,
      estacion: 'ENTRADAS',
      idCategoria: 1,
      categoria: 'Entradas',
      disponible: true
    }
  ];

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

  const mockInventarioService = {
    getInsumos: () => of(mockInsumos),
    getAlertas: () => of([mockInsumos[1]]),
    reponerStock: (id: number, cantidad: number) =>
      of({ ...mockInsumos[0], stockActual: mockInsumos[0].stockActual + cantidad }),
    getRecetaPorProducto: () => of(mockReceta)
  };

  const mockCatalogoService = {
    getProductos: () => of(mockProductos),
    getDishImage: () => 'assets/dishes/ceviche-clasico.jpg'
  };

  const mockAuthService = {
    currentUser: () => ({ idUsuario: 5, username: 'admin', rol: 'ADMINISTRADOR' }),
    currentRole: () => 'ADMINISTRADOR',
    hasRole: (roles: string | string[]) => {
      const r = Array.isArray(roles) ? roles : [roles];
      return r.includes('ADMINISTRADOR');
    }
  };

  const mockNotificationService = {
    success: () => {},
    warning: () => {},
    error: () => {},
    info: () => {}
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventarioComponent],
      providers: [
        { provide: InventarioService, useValue: mockInventarioService },
        { provide: CatalogoService, useValue: mockCatalogoService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(InventarioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load insumos and products on init', () => {
    expect(component).toBeTruthy();
    expect(component.insumos().length).toBe(3);
    expect(component.productos().length).toBe(1);
    expect(component.totalInsumos()).toBe(3);
    expect(component.totalBajoMinimo()).toBe(1);
    expect(component.totalOptimos()).toBe(2);
  });

  it('should filter insumos by search text and under-minimum alert', () => {
    component.searchQuery.set('Limón');
    expect(component.insumosFiltrados().length).toBe(1);
    expect(component.insumosFiltrados()[0].nombre).toBe('Limón');

    component.searchQuery.set('');
    component.filterOnlyAlerts.set(true);
    expect(component.insumosFiltrados().length).toBe(1);
    expect(component.insumosFiltrados()[0].bajoMinimo).toBe(true);
  });

  it('should handle replenishment modal and calculate new projected stock', () => {
    component.abrirModalReposicion(mockInsumos[0]);
    expect(component.selectedInsumoParaReponer()?.idInsumo).toBe(1);

    component.cantidadReponer.set(10);
    expect(component.nuevoStockEstimado()).toBe(30);

    component.confirmarReposicion();
    expect(component.selectedInsumoParaReponer()).toBeNull();
  });

  it('should load recipe items when dish is selected', () => {
    component.seleccionarProductoReceta(1);
    expect(component.selectedProductoId()).toBe(1);
    expect(component.recetaItems().length).toBe(1);
    expect(component.recetaItems()[0].nombreInsumo).toBe('Pescado');
  });

  it('should calculate related stock for a recipe item', () => {
    const rel = component.getInsumoStockRelacionado(1);
    expect(rel).toBeDefined();
    expect(rel?.nombre).toBe('Pescado');
    expect(rel?.stockActual).toBe(20);
  });
});
