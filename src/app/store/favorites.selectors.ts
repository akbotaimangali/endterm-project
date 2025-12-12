// src/app/store/favorites/favorites.selectors.ts
import { createSelector, createFeatureSelector } from '@ngrx/store';
import { FavState } from './favorites.reducer';

export const selectFavState = createFeatureSelector<FavState>('favorites');

export const selectFavorites = createSelector(
  selectFavState,
  (state) => state.items
);

export const selectCount = createSelector(
  selectFavorites,
  (items) => items.length
);
