import type { Routes } from '@angular/router';
export const adminRoutes: Routes = [
 {path:'admin',loadComponent:()=>import('./admin').then(m=>m.AdminComponent),title:'Lunavia editor'}
];
