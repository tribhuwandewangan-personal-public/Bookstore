import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly navItems = [
    { label: 'Books', path: '/books', icon: '📚' },
    { label: 'Authors', path: '/authors', icon: '✍️' },
    { label: 'Categories', path: '/categories', icon: '🏷️' },
    { label: 'Orders', path: '/orders', icon: '🛒' },
  ];

  logout() {
    this.authService.logout();
  }
}
