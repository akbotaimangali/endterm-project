import { Component, inject } from '@angular/core';
import { NgIf, AsyncPipe } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-user-avatar',
  standalone: true,
  imports: [NgIf, AsyncPipe],
  templateUrl: './user-avatar.html',
  styleUrls: ['./user-avatar.scss'],
})
export class UserAvatarComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly user$ = this.auth.currentUser$;

  goToProfile(): void {
    this.router.navigate(['/profile']);
  }

  goToLogin(): void {
    this.router.navigate(['/login']);
  }

  getInitial(user: { displayName: string | null; email: string | null }): string {
    const src = (user.displayName || user.email || 'U').trim();
    return src ? src[0].toUpperCase() : 'U';
  }
}
