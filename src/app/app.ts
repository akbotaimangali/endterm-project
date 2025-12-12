import { Component, OnDestroy, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Subscription } from 'rxjs';

import { AuthService } from './services/auth.service';
import { FavoritesService } from './services/favorites.service';
import { NotificationService } from './services/notification.service';

import { OfflineBannerComponent } from './shared/offline-banner';
import { HeaderComponent } from './layout/header';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, OfflineBannerComponent, HeaderComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
})
export class App implements OnDestroy {
  private auth = inject(AuthService);
  private favorites = inject(FavoritesService);
  private notif = inject(NotificationService);

  private sub: Subscription;

  constructor() {
    this.sub = this.auth.currentUser$.subscribe((user) => {
      this.favorites.setUser(user ? user.uid : null);
    });

    this.notif.requestPermission();
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
