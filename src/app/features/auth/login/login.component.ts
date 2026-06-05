import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { form, required, email, minLength } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './login.component.html',
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly isRegisterMode = signal(false);
  readonly successMessage = signal<string | null>(null);

  // signal model
  readonly loginModel = signal({ username: '', password: '' });

  // form schema with validation
  readonly loginForm = form(this.loginModel, (schema) => {
    required(schema.username, { message: 'Email is required' });
    email(schema.username, { message: 'Enter a valid email' });
    required(schema.password, { message: 'Password is required' });
    minLength(schema.password, 6, { message: 'Minimum 6 characters' });
  });

  async onSubmit(event: Event) {
    event.preventDefault();
    if (!this.loginForm().valid()) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const { username, password } = this.loginModel();

    try {
      const action$ = this.isRegisterMode()
        ? this.authService.register({ username, password })
        : this.authService.login({ username, password });

      await firstValueFrom(action$);

      if (this.isRegisterMode()) {
        this.successMessage.set('Account created! Please sign in.');
        this.isRegisterMode.set(false);
        this.loginModel.set({ username, password: '' });
      } else {
        await this.router.navigate(['/books']);
      }
    } catch (err: any) {
      this.errorMessage.set(err?.error?.message ?? 'Something went wrong. Please try again.');
    } finally {
      this.isLoading.set(false);
    }
  }

  toggleMode() {
    this.isRegisterMode.update((v) => !v);
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.loginModel.set({ username: '', password: '' });
  }

  // field error helpers
  usernameErrors() {
    return this.loginForm.username()?.errors()?.[0];
  }

  passwordErrors() {
    return this.loginForm.password()?.errors()?.[0];
  }
}
