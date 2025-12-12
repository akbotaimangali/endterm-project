// src/app/services/favorites.service.ts
import { Injectable, inject } from '@angular/core';
import { Firestore, doc, docData, setDoc } from '@angular/fire/firestore';
import { BehaviorSubject, firstValueFrom } from 'rxjs';

export interface FavoriteItem {
  id: string;
  name: string;
  thumb: string;
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly storageKey = 'six-hearts-favorites';

  private firestore = inject(Firestore);

  private currentUserId: string | null = null;

  // ✅ merge будет выполняться 1 раз НА КАЖДОГО UID
  private mergedForUid: string | null = null;

  // ✅ UI message stream
  private mergeMessageSubject = new BehaviorSubject<string | null>(null);
  readonly mergeMessage$ = this.mergeMessageSubject.asObservable();

  getAll(): FavoriteItem[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveAll(items: FavoriteItem[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(items));

    if (this.currentUserId) {
      this.saveToServer(this.currentUserId, items).catch((e) =>
        console.error('Failed to sync favorites to Firestore', e)
      );
    }
  }

  isFavorite(id: string): boolean {
    return this.getAll().some((i) => i.id === id);
  }

  toggle(item: FavoriteItem): void {
    const all = this.getAll();
    const exists = all.some((i) => i.id === item.id);

    const updated = exists ? all.filter((i) => i.id !== item.id) : [...all, item];
    this.saveAll(updated);
  }

  remove(id: string): void {
    const updated = this.getAll().filter((i) => i.id !== id);
    this.saveAll(updated);
  }

  clear(): void {
    this.saveAll([]);
  }

  private userDoc(uid: string) {
    return doc(this.firestore, `users/${uid}`);
  }

  private async loadFromServer(uid: string): Promise<FavoriteItem[]> {
    try {
      const data$ = docData(this.userDoc(uid));
      const data: any = await firstValueFrom(data$);
      return (data?.favorites as FavoriteItem[]) ?? [];
    } catch {
      return [];
    }
  }

  private async saveToServer(uid: string, items: FavoriteItem[]): Promise<void> {
    await setDoc(this.userDoc(uid), { favorites: items }, { merge: true });
  }

  private mergeFavorites(local: FavoriteItem[], server: FavoriteItem[]): FavoriteItem[] {
    const map = new Map<string, FavoriteItem>();

    for (const item of server) {
      if (item?.id) map.set(item.id, item);
    }
    for (const item of local) {
      if (item?.id && !map.has(item.id)) map.set(item.id, item);
    }

    return Array.from(map.values());
  }

  /**
   * ✅ вызывать при любом изменении auth state:
   * - uid появился (login)
   * - uid исчез (logout)
   * - uid сменился (другой юзер)
   */
  setUser(uid: string | null): void {
    this.currentUserId = uid;
    this.mergeMessageSubject.next(null);

    if (!uid) {
      // logout: сбрасываем marker, чтобы для следующего юзера merge снова сработал
      this.mergedForUid = null;
      return;
    }

    // если уже мерджили для этого uid — не повторяем
    if (this.mergedForUid === uid) return;

    this.mergedForUid = uid;
    this.syncWithServer(uid);
  }

  private async syncWithServer(uid: string): Promise<void> {
    try {
      const local = this.getAll();
      const server = await this.loadFromServer(uid);
      const merged = this.mergeFavorites(local, server);

      const localIds = new Set(local.map((x) => x.id));
      const serverIds = new Set(server.map((x) => x.id));

      const localOnly = local.filter((x) => !serverIds.has(x.id)).length;
      const serverOnly = server.filter((x) => !localIds.has(x.id)).length;

      this.saveAll(merged);

      // ✅ UI message только если реально было что мерджить
      if (local.length > 0 && server.length > 0 && (localOnly > 0 || serverOnly > 0)) {
        this.mergeMessageSubject.next(
          'Your local favorites were merged with your account favorites.'
        );
      }
    } catch (e) {
      console.error('Failed to sync favorites with server', e);
    }
  }
}
