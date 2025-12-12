import { Component } from '@angular/core';
import { NgIf, AsyncPipe } from '@angular/common';
import { OnlineStatusService } from '../services/online-status.service';

@Component({
  selector: 'app-offline-banner',
  standalone: true,
  imports: [NgIf, AsyncPipe],
  template: `
    <div class="offline-banner" *ngIf="(isOnline$ | async) === false">
      You are offline. Some features may not be available.
    </div>
  `,
})
export class OfflineBannerComponent {
  readonly isOnline$;

  constructor(private onlineStatus: OnlineStatusService) {
    this.isOnline$ = this.onlineStatus.isOnline$;
  }
}
