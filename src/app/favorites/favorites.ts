import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

import { FavoritesService, FavoriteItem } from '../services/favorites.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  templateUrl: './favorites.html',
  styleUrls: ['./favorites.scss'],
  imports: [CommonModule, RouterLink],
})
export class FavoritesComponent implements OnInit {
  favorites: FavoriteItem[] = [];
  isLoading = true;
  error = '';

  mergeMessage$!: Observable<string | null>;

  constructor(
    private favoritesService: FavoritesService,
    private router: Router
  ) {
    this.mergeMessage$ = this.favoritesService.mergeMessage$;
  }

  ngOnInit(): void {
    this.loadFavorites();
  }

  private loadFavorites(): void {
    this.isLoading = true;
    this.error = '';

    try {
      this.favorites = this.favoritesService.getAll();
      this.isLoading = false;
    } catch (e) {
      console.error(e);
      this.error = 'Failed to load favorites.';
      this.isLoading = false;
    }
  }

  onOpen(item: FavoriteItem): void {
    this.router.navigate(['/items', item.id]);
  }

  onRemove(id: string): void {
    this.favoritesService.remove(id);
    this.loadFavorites();
  }

  onClearAll(): void {
    this.favoritesService.clear();
    this.loadFavorites();
  }
}
