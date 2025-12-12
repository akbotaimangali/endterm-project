import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, of } from 'rxjs';
import { map, switchMap, tap, catchError, takeUntil } from 'rxjs/operators';

import { ItemsService, MealDetails, MenuItem } from '../../services/items.service';
import { FavoritesService } from '../../services/favorites.service';

@Component({
  selector: 'app-item-details',
  standalone: true,
  templateUrl: './item-details.html',
  styleUrls: ['./item-details.scss'],
  imports: [CommonModule, RouterLink],
})
export class ItemDetailsComponent implements OnInit, OnDestroy {
  item: MealDetails | null = null;
  isLoading = true;
  error = '';
  isFavorite = false;

  private currentMenuItem: MenuItem | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private itemsService: ItemsService,
    private favoritesService: FavoritesService
  ) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => params.get('id')),
        tap(() => {
          this.isLoading = true;
          this.error = '';
          this.item = null;
          this.currentMenuItem = null;
          this.isFavorite = false;
        }),
        switchMap((id) => {
          if (!id) {
            this.error = 'Dessert not found.';
            this.isLoading = false;
            return of<MealDetails | null>(null);
          }

          return this.itemsService.getItemDetails(id).pipe(
            catchError((err: unknown) => {
              console.error(err);
              this.error = 'Failed to load dessert.';
              this.isLoading = false;
              return of<MealDetails | null>(null);
            })
          );
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((meal) => {
        if (!meal) {
          if (!this.error) this.error = 'Dessert not found.';
          this.isLoading = false;
          return;
        }

        this.item = meal;
        this.currentMenuItem = {
          id: meal.id,
          name: meal.name,
          thumb: meal.thumb,
        };

        this.isFavorite = this.favoritesService.isFavorite(meal.id);
        this.isLoading = false;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onToggleFavorite(): void {
    if (!this.currentMenuItem) return;

    this.favoritesService.toggle(this.currentMenuItem);
    this.isFavorite = this.favoritesService.isFavorite(this.currentMenuItem.id);
  }
}
