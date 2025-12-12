// src/app/services/auth.service.ts
import { Injectable, inject } from '@angular/core';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  user,
} from '@angular/fire/auth';
import { from, firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private auth = inject(Auth);

  /** 🔥 Стрим текущего пользователя */
  currentUser$ = user(this.auth);

  /** SIGNUP — регистрация + установка displayName */
  signup(name: string, email: string, password: string) {
    return from(
      createUserWithEmailAndPassword(this.auth, email, password).then((cred) => {
        if (cred.user && name.trim()) {
          return updateProfile(cred.user, {
            displayName: name.trim(),
          }).then(() => cred);
        }
        return cred;
      })
    );
  }

  /** LOGIN */
  login(email: string, password: string) {
    return from(signInWithEmailAndPassword(this.auth, email, password));
  }

  /** LOGOUT */
  logout() {
    return from(signOut(this.auth));
  }

  /** ✅ Обновление фото в Firebase Auth (user.photoURL) — для await */
  async updatePhotoUrl(photoURL: string): Promise<void> {
    // берем текущего юзера (надежнее, чем this.auth.currentUser)
    const u = await firstValueFrom(this.currentUser$);
    if (!u) throw new Error('No authenticated user to update photo URL');

    await updateProfile(u, { photoURL });
  }
}
