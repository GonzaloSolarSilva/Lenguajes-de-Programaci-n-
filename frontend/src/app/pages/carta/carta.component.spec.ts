import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { CartaComponent } from './carta.component';
import { CatalogoService } from '../../core/services/catalogo.service';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { CategoriaResponse, ProductoResponse } from '../../core/models/catalogo.model';

describe('CartaComponent', () => {
  let component: CartaComponent;
  let fixture: ComponentFixture<CartaComponent>;

  const mockCategorias: CategoriaResponse[] = [
    { idCategoria: 1, nombre: 'Entradas' },
    { idCategoria: 2, nombre: 'Platos de fondo' }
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
    },
    {
      idProducto: 2,
      nombre: 'Lomo saltado',
      descripcion: 'Lomo fino salteado al wok',
      precio: 32.0,
      estacion: 'FONDOS',
      idCategoria: 2,
      categoria: 'Platos de fondo',
      disponible: true
    },
    {
      idProducto: 3,
      nombre: 'Causa limeña',
      descripcion: 'Causa con pollo',
      precio: 18.0,
      estacion: 'ENTRADAS',
      idCategoria: 1,
      categoria: 'Entradas',
      disponible: false
    }
  ];

  const mockCatalogoService = {
    getCategorias: () => of(mockCategorias),
    getProductos: () => of(mockProductos),
    getDishImage: () => 'assets/dishes/ceviche-clasico.jpg'
  };

  const mockAuthService = {
    currentUser: () => ({ idUsuario: 1, username: 'mesero1', rol: 'MESERO' }),
    hasRole: () => true
  };

  const mockNotificationService = {
    success: () => {},
    error: () => {},
    warning: () => {},
    info: () => {}
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartaComponent],
      providers: [
        { provide: CatalogoService, useValue: mockCatalogoService },
        { provide: AuthService, useValue: mockAuthService },
        { provide: NotificationService, useValue: mockNotificationService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CartaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and load products and categories', () => {
    expect(component).toBeTruthy();
    expect(component.productos().length).toBe(3);
    expect(component.categorias().length).toBe(2);
  });

  it('should compute product metrics correctly', () => {
    expect(component.totalProductos()).toBe(3);
    expect(component.disponiblesCount()).toBe(2);
    expect(component.agotadosCount()).toBe(1);
  });

  it('should filter products by search term', () => {
    component.searchTerm.set('lomo');
    const filtered = component.filteredProductos();
    expect(filtered.length).toBe(1);
    expect(filtered[0].nombre).toBe('Lomo saltado');
  });

  it('should filter products by category', () => {
    component.selectCategoria(1); // Entradas
    const filtered = component.filteredProductos();
    expect(filtered.length).toBe(2);
    expect(filtered.every((p) => p.idCategoria === 1)).toBe(true);
  });

  it('should filter products by availability when toggleSoloDisponibles is active', () => {
    component.toggleSoloDisponibles();
    expect(component.soloDisponibles()).toBe(true);
    const filtered = component.filteredProductos();
    expect(filtered.length).toBe(2);
    expect(filtered.every((p) => p.disponible)).toBe(true);
  });
});
