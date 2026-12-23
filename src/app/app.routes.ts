import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Hiccup',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'quiz/new',
    title: 'Nowa sesja · Hiccup',
    loadComponent: () => import('./features/quiz/quiz-setup/quiz-setup').then((m) => m.QuizSetup),
  },
  {
    path: 'quiz/:sessionId',
    title: 'Ćwiczenie · Hiccup',
    loadComponent: () =>
      import('./features/quiz/quiz-player/quiz-player').then((m) => m.QuizPlayer),
  },
  {
    path: 'quiz/:sessionId/summary',
    title: 'Podsumowanie · Hiccup',
    loadComponent: () =>
      import('./features/quiz/quiz-summary/quiz-summary').then((m) => m.QuizSummary),
  },
  {
    path: 'progress',
    title: 'Postępy · Hiccup',
    loadComponent: () => import('./features/progress/progress').then((m) => m.Progress),
  },
  {
    path: 'catalog',
    title: 'Katalog · Hiccup',
    loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog),
  },
  { path: '**', redirectTo: '' },
];
