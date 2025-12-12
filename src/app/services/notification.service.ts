import { Injectable } from '@angular/core';
import { getMessaging, getToken } from '@angular/fire/messaging';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  async requestPermission() {
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') return null;

      const messaging = getMessaging();

      // ✅ берём из environment.firebase.vapidKey
      return await getToken(messaging, { vapidKey: environment.firebase.vapidKey });
    } catch (e) {
      console.error(e);
      return null;
    }
  }
}
