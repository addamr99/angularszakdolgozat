import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { FavoritesComponent } from './pages/favorites/favorites';
import { SettingsComponent } from './pages/settings/settings';
import { ChartsComponent } from './pages/charts/charts';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
  },
  { 
    path: 'favorites', 
    component: FavoritesComponent, 
  }, 
  {
    path: 'settings',
    component: SettingsComponent,
  },
  {
    path: 'charts',
    component: ChartsComponent,
  },
  {
    path: '**',
    redirectTo: '',
  },
];
