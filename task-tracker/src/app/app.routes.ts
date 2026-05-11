import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { publicGuard } from './guards/public.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [publicGuard],
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginPageComponent),
  },
  {
    path: 'register',
    canActivate: [publicGuard],
    loadComponent: () => import('./pages/register/register').then((m) => m.RegisterPageComponent),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPageComponent),
  },
  {
    path: 'tasks/create',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/task-create/task-create').then((m) => m.TaskCreatePageComponent),
  },
  {
    path: 'tasks/edit/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/task-edit/task-edit').then((m) => m.TaskEditPageComponent),
  },
  {
    path: 'tasks/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/task-detail/task-detail').then((m) => m.TaskDetailPageComponent),
  },
  {
    path: 'tasks',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/tasks/tasks').then((m) => m.TasksPageComponent),
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];
