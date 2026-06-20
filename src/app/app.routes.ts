import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'books', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'books',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/books/book-list/book-list.component').then((m) => m.BookListComponent),
  },
  {
    path: 'books/new',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/books/book-detail/book-detail.component').then(
        (m) => m.BookDetailComponent,
      ),
  },
  {
    path: 'books/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/books/book-detail/book-detail.component').then(
        (m) => m.BookDetailComponent,
      ),
  },
  {
    path: 'authors',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/authors/author-list/author-list.component').then(
        (m) => m.AuthorListComponent,
      ),
  },
  {
    path: 'authors/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/authors/author-detail/author-detail.component').then(
        (m) => m.AuthorDetailComponent,
      ),
  },
  {
    path: 'categories',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/categories/category-list/category-list.component').then(
        (m) => m.CategoryListComponent,
      ),
  },
  {
    path: 'categories/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/categories/category-detail/category-detail.component').then(
        (m) => m.CategoryDetailComponent,
      ),
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/orders/order-list/order-list.component').then((m) => m.OrderListComponent),
  },
  {
    path: 'orders/create',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/orders/order-create/order-create.component').then(
        (m) => m.OrderCreateComponent,
      ),
  },
  {
    path: 'orders/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/orders/order-detail/order-detail.component').then(
        (m) => m.OrderDetailComponent,
      ),
  },
  {
    path: 'publishers',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/publisher/publisher-list/publisher-list.component').then(
        (m) => m.PublisherListComponent,
      ),
  },
  {
    path: 'publishers/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/publisher/publisher-detail/publisher-detail.component').then(
        (m) => m.PublisherDetailComponent,
      ),
  },
  { path: '**', redirectTo: 'books' },
];
