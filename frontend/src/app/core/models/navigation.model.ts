import { AppRole } from './auth.model';

export interface NavItem {
  label: string;
  route: string;
  icon: string;
  roles: AppRole[];
  description: string;
  badge?: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Inicio',
    route: '/inicio',
    icon: 'home',
    roles: ['ADMINISTRADOR', 'MESERO', 'COCINERO', 'CAJERO'],
    description: 'Panel general de bienvenida y estado del restaurante.'
  },
  {
    label: 'Mesas',
    route: '/mesas',
    icon: 'table',
    roles: ['ADMINISTRADOR', 'MESERO', 'CAJERO'],
    description: 'Gestión y estado en tiempo real de mesas del salón.'
  },
  {
    label: 'Carta Digital',
    route: '/carta',
    icon: 'book-open',
    roles: ['ADMINISTRADOR', 'MESERO', 'COCINERO', 'CAJERO'],
    description: 'Consulta de categorías y platos criollos disponibles.'
  },
  {
    label: 'Pedidos',
    route: '/pedidos',
    icon: 'clipboard-list',
    roles: ['ADMINISTRADOR', 'MESERO', 'COCINERO', 'CAJERO'],
    description: 'Toma de pedidos, comandas activas y avance de atención.'
  },
  {
    label: 'Cocina',
    route: '/cocina',
    icon: 'utensils',
    roles: ['ADMINISTRADOR', 'COCINERO'],
    description: 'Gestión de comandas y avance de preparación en cocina.'
  },
  {
    label: 'Caja',
    route: '/caja',
    icon: 'cash-register',
    roles: ['ADMINISTRADOR', 'CAJERO'],
    description: 'Cobro de pedidos, métodos de pago y arqueo de caja.'
  },
  {
    label: 'Inventario',
    route: '/inventario',
    icon: 'boxes',
    roles: ['ADMINISTRADOR', 'COCINERO'],
    description: 'Control de insumos, alertas de stock mínimo y reposición.'
  },
  {
    label: 'Reportes',
    route: '/reportes',
    icon: 'chart-pie',
    roles: ['ADMINISTRADOR', 'CAJERO'],
    description: 'Resumen de ventas por turno, métricas operativas y auditoría.'
  }
];
