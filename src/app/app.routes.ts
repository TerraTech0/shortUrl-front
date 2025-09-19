import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/shorten',
    pathMatch: 'full'
  },
  {
    path: 'shorten',
    loadComponent: () => import('./components/url-shortener/url-shortener.component').then(m => m.UrlShortenerComponent)
  },
  {
    path: 'manage',
    loadComponent: () => import('./components/url-management/url-management.component').then(m => m.UrlManagementComponent)
  },
  {
    path: 'analytics/:id',
    loadComponent: () => import('./components/url-analytics/url-analytics.component').then(m => m.UrlAnalyticsComponent)
  },
  {
    path: '**',
    redirectTo: '/shorten'
  }
];
