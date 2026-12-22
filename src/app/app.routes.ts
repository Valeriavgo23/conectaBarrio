import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Inicio | ConectaBarrio',
    loadComponent: () => import('./pages/home/home').then((page) => page.HomePage),
  },
  {
    path: 'solicitudes',
    title: 'Solicitudes | ConectaBarrio',
    loadComponent: () =>
      import('./pages/solicitudes/solicitudes').then((page) => page.SolicitudesPage),
  },
  {
    path: 'solicitudes/nueva',
    title: 'Nueva solicitud | ConectaBarrio',
    loadComponent: () =>
      import('./pages/solicitud-form/solicitud-form').then((page) => page.SolicitudFormPage),
  },
  {
    path: 'solicitudes/:id',
    title: 'Detalle de solicitud | ConectaBarrio',
    loadComponent: () =>
      import('./pages/solicitud-detail/solicitud-detail').then((page) => page.SolicitudDetailPage),
  },
  {
    path: 'lideres',
    title: 'Líderes | ConectaBarrio',
    loadComponent: () => import('./pages/lideres/lideres').then((page) => page.LideresPage),
  },
];
