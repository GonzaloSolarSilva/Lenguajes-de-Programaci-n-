import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LayoutComponent } from './layout/layout.component';
import { LoginComponent } from './pages/login/login.component';
import { InicioComponent } from './pages/inicio/inicio.component';
import { MesasComponent } from './pages/mesas/mesas.component';
import { CartaComponent } from './pages/carta/carta.component';
import { PedidosComponent } from './pages/pedidos/pedidos.component';
import { CocinaComponent } from './pages/cocina/cocina.component';
import { CajaComponent } from './pages/caja/caja.component';
import { InventarioComponent } from './pages/inventario/inventario.component';
import { ReportesComponent } from './pages/reportes/reportes.component';
import { ForbiddenComponent } from './pages/forbidden/forbidden.component';

export const routes: Routes = [
  // Ruta pública de inicio de sesión
  {
    path: 'login',
    component: LoginComponent,
    title: 'Iniciar Sesión — Sabor Criollo'
  },

  // Estructura principal protegida por AuthGuard
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'inicio'
      },
      {
        path: 'inicio',
        component: InicioComponent,
        title: 'Inicio — Sabor Criollo'
      },
      {
        path: 'mesas',
        component: MesasComponent,
        canActivate: [roleGuard],
        data: { expectedRoles: ['ADMINISTRADOR', 'MESERO', 'CAJERO'] },
        title: 'Mesas — Sabor Criollo'
      },
      {
        path: 'carta',
        component: CartaComponent,
        canActivate: [roleGuard],
        data: { expectedRoles: ['ADMINISTRADOR', 'MESERO', 'COCINERO', 'CAJERO'] },
        title: 'Carta Digital — Sabor Criollo'
      },
      {
        path: 'pedidos',
        component: PedidosComponent,
        canActivate: [roleGuard],
        data: { expectedRoles: ['ADMINISTRADOR', 'MESERO', 'COCINERO', 'CAJERO'] },
        title: 'Pedidos — Sabor Criollo'
      },
      {
        path: 'cocina',
        component: CocinaComponent,
        canActivate: [roleGuard],
        data: { expectedRoles: ['ADMINISTRADOR', 'COCINERO'] },
        title: 'Cocina — Sabor Criollo'
      },
      {
        path: 'caja',
        component: CajaComponent,
        canActivate: [roleGuard],
        data: { expectedRoles: ['ADMINISTRADOR', 'CAJERO'] },
        title: 'Caja — Sabor Criollo'
      },
      {
        path: 'inventario',
        component: InventarioComponent,
        canActivate: [roleGuard],
        data: { expectedRoles: ['ADMINISTRADOR', 'COCINERO'] },
        title: 'Inventario — Sabor Criollo'
      },
      {
        path: 'reportes',
        component: ReportesComponent,
        canActivate: [roleGuard],
        data: { expectedRoles: ['ADMINISTRADOR', 'CAJERO'] },
        title: 'Reportes — Sabor Criollo'
      },
      {
        path: 'acceso-denegado',
        component: ForbiddenComponent,
        title: 'Acceso Denegado — Sabor Criollo'
      }
    ]
  },

  // Comodín para redirigir a inicio
  {
    path: '**',
    redirectTo: 'inicio'
  }
];
