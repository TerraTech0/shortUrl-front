import { Routes } from '@angular/router';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { UrlShortenerComponent } from './components/url-shortener/url-shortener.component';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'home', component: UrlShortenerComponent },
  { path: 'shortener', component: UrlShortenerComponent },
  { path: '**', redirectTo: '/login' }
];