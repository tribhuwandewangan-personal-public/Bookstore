import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    @if (authService.isLoggedIn()) {
      <app-navbar />
    }
    <main class="p-4">
      <router-outlet />
    </main>
  `,
})
export class App {
  readonly authService = inject(AuthService);
}
