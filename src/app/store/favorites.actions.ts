// src/app/store/favorites/favorites.actions.ts
import { createAction, props } from '@ngrx/store';
import { FavoriteItem } from './favorites.models';

// ✅ установить весь список (после загрузки из localStorage/Firestore)
export const setFavorites = createAction(
  '[Fav] Set',
  props<{ items: FavoriteItem[] }>()
);

export const addFavorite = createAction(
  '[Fav] Add',
  props<{ item: FavoriteItem }>()
);

export const removeFavorite = createAction(
  '[Fav] Remove',
  props<{ id: string }>()
);

export const clearFavorites = createAction('[Fav] Clear');
