import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ItemsService, MenuItem } from '../services/items.service';

import { BehaviorSubject, Subscription, of } from 'rxjs';
import {
  map,
  debounceTime,
  distinctUntilChanged,
  catchError,
  shareReplay,
  switchMap,
  finalize,
  timeout,
} from 'rxjs/operators';

@Component({
  selector: 'app-menu',
  standalone: true,
  templateUrl: './menu.html',
  styleUrls: ['./menu.scss'],
  imports: [CommonModule, FormsModule, RouterLink],
})
export class Menu implements OnInit, OnDestroy {
  search = '';
  isLoading = true;
  error = '';

  // ✅ items loaded from API
  items: MenuItem[] = [];

  // ✅ simple local filter (allowed because API doesn't support these)
  filter: 'all' | 'chocolate' | 'cake' | 'cream' = 'all';

  private searchTerm$ = new BehaviorSubject<string>('');
  private subscriptions = new Subscription();

  constructor(
    private itemsService: ItemsService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // read search from URL once (so refresh keeps search)
    const queryParams$ = this.route.queryParamMap.pipe(
      map((params) => {
        const search = params.get('search') ?? '';
        return { search };
      }),
      shareReplay(1)
    );

    this.subscriptions.add(
      queryParams$.subscribe(({ search }) => {
        this.search = search;
        this.searchTerm$.next(search);
      })
    );

    // debounce search -> update URL
    const debouncedSearchSub = this.searchTerm$
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe((term) => {
        this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { search: term || null },
          queryParamsHandling: 'merge',
        });
      });
    this.subscriptions.add(debouncedSearchSub);

    // load from API (search.php OR filter.php)
    const itemsSub = queryParams$
      .pipe(
        map((p) => p.search.trim()),
        switchMap((term) => {
          this.isLoading = true;
          this.error = '';

          const source$ = term
            ? this.itemsService.searchDesserts(term)
            : this.itemsService.getDesserts();

          return source$.pipe(
            timeout(10000),
            catchError((err: unknown) => {
              console.error(err);
              this.error = 'Failed to load menu.';
              return of<MenuItem[]>([]);
            }),
            finalize(() => {
              this.isLoading = false;
            })
          );
        })
      )
      .subscribe((items) => {
        this.items = items;
      });

    this.subscriptions.add(itemsSub);
  }

  onSearchChange(value: string): void {
    this.searchTerm$.next(value);
  }

  setFilter(next: 'all' | 'chocolate' | 'cake' | 'cream'): void {
    this.filter = next;
  }

  filteredItems(): MenuItem[] {
    if (this.filter === 'all') return this.items;

    const key = this.filter.toLowerCase();
    return this.items.filter((item) =>
      item.name.toLowerCase().includes(key)
    );
  }

  reload(): void {
    // force reload by changing URL param
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { ts: Date.now() },
      queryParamsHandling: 'merge',
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
