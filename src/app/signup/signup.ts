import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  templateUrl: './signup.html',
  styleUrls: ['./signup.scss'],
  imports: [FormsModule, RouterLink, NgIf],
})
export class SignupComponent {
  fullName = '';
  email = '';
  password = '';
  repeatPassword = '';
  error = '';

  private auth = inject(AuthService);
  private router = inject(Router);

  onSignup() {
    this.error = '';

    const name = this.fullName.trim();
    const email = this.email.trim();
    const password = this.password;
    const repeat = this.repeatPassword;

    // 1) Все поля заполнены
    if (!name || !email || !password || !repeat) {
      this.error = 'Please fill in all fields.';
      return;
    }

    // 2) Email syntax validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      this.error = 'Please enter a valid email address.';
      return;
    }

    // 3) Повтор пароля
    if (password !== repeat) {
      this.error = 'Passwords do not match.';
      return;
    }

    // 4) Сложность пароля: 8+ символов, цифра, спецсимвол
    const hasMinLength = password.length >= 8;
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    if (!hasMinLength || !hasNumber || !hasSpecial) {
      this.error =
        'Password must be at least 8 characters and include a number and a special character.';
      return;
    }

    // 5) Если всё ок — отправляем запрос в Firebase
    this.auth.signup(name, email, password).subscribe({
      next: () => this.router.navigate(['/profile']),
      error: () => {
        this.error = 'Sign up failed';
      },
    });
  }
}
