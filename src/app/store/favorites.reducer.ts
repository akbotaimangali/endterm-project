// src/app/store/favorites/favorites.reducer.ts
import { createReducer, on } from '@ngrx/store';
import * as FavActions from './favorites.actions';
import { FavoriteItem } from './favorites.models';

export interface FavState {
  items: FavoriteItem[];
}

export const initialFavState: FavState = {
  items: [],
};

export const favoritesReducer = createReducer(
  initialFavState,

  // ✅ set all items at once
  on(FavActions.setFavorites, (state, { items }) => ({
    ...state,
    items: [...items],
  })),

  on(FavActions.addFavorite, (state, { item }) => ({
    ...state,
    items: [...state.items, item],
  })),

  on(FavActions.removeFavorite, (state, { id }) => ({
    ...state,
    items: state.items.filter((i) => i.id !== id),
  })),

  on(FavActions.clearFavorites, (state) => ({
    ...state,
    items: [],
  }))
);
