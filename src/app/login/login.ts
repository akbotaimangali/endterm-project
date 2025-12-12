import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
  imports: [FormsModule, RouterLink, NgIf],
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';

  private auth = inject(AuthService);
  private router = inject(Router);

  onLogin() {
    this.error = '';
    const email = this.email.trim();
    const password = this.password;

    if (!email || !password) {
      this.error = 'Please enter email and password.';
      return;
    }

    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/profile']),
      error: () => (this.error = 'Login failed'),
    });
  }

  goToSignup() {
    this.router.navigate(['/signup']);
  }
}
