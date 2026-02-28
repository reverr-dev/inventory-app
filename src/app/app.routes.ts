import { Routes } from '@angular/router';
import { Dashboard } from './components/dashboard/dashboard';
import { Products } from './components/products/products';
import { Categories } from './components/categories/categories';
import { Reports } from './components/reports/reports';
import { Settings } from './components/settings/settings';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'products', component: Products },
  { path: 'categories', component: Categories },
  { path: 'reports', component: Reports },
  { path: 'settings', component: Settings },
  { path: '**', redirectTo: '' }
];
