// src/app/services/i18n.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type Lang = 'en' | 'ru' | 'kz';

@Injectable({ providedIn: 'root' })
export class I18nService {
  private lang$ = new BehaviorSubject<Lang>('en');

  translations: Record<Lang, Record<string, string>> = {
    en: {
      menu_title: 'Six Hearts Menu',
      menu_subtitle: 'Desserts for cozy evenings',
      favorites: 'Favorites',
      profile: 'Profile',
      login: 'Login',
    },
    ru: {
      menu_title: 'Меню Six Hearts',
      menu_subtitle: 'Десерты для уютных вечеров',
      favorites: 'Избранное',
      profile: 'Профиль',
      login: 'Войти',
    },
    kz: {
      menu_title: 'Six Hearts мәзірі',
      menu_subtitle: 'Жылы кештерге арналған десерттер',
      favorites: 'Таңдаулылар',
      profile: 'Профиль',
      login: 'Кіру',
    },
  };

  setLang(lang: Lang) {
    this.lang$.next(lang);
  }

  getLang$() {
    return this.lang$.asObservable();
  }

  get current() {
    return this.lang$.value;
  }

  t(key: string): string {
    return this.translations[this.current][key] ?? key;
  }
}
