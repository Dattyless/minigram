import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { RestApiService } from '../../services/rest-api.service';

interface RegisterCredentials {
  username: string;
  email: string;
  password: string;
}

@Component({
  imports: [
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    FormField,
    RouterLink,
  ],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private readonly api = inject(RestApiService);
  private readonly router = inject(Router);

  protected readonly credentials = signal<RegisterCredentials>({
    username: '',
    email: '',
    password: '',
  });

  protected readonly registerForm = form(this.credentials, (p) => {
    required(p.username, { message: 'Debes introducir un usuario' });
    required(p.email, { message: 'Debes introducir un correo' });
    email(p.email, { message: 'Correo no válido' });
    required(p.password, { message: 'Debes introducir una contraseña' });
  });

  protected readonly hide = signal(true);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected clickEvent(event: MouseEvent): void {
    this.hide.update((hidden) => !hidden);
    event.stopPropagation();
  }

  protected submit(event: Event): void {
    event.preventDefault();

    if (this.registerForm().invalid()) {
      this.registerForm().markAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set(null);

    const { username, email, password } = this.credentials();

    this.api.register(username, email, password).subscribe({
      next: ({ success, message }) => {
        this.loading.set(false);

        if (success) {
          void this.router.navigateByUrl('/login');
          return;
        }

        this.errorMessage.set(message ?? 'No se ha podido crear la cuenta');
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('No se ha podido conectar con el servidor');
      },
    });
  }
}
