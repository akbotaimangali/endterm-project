import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ItemsService, MenuItem } from '../../services/items.service';

@Component({
  selector: 'app-items-list',
  standalone: true,
  templateUrl: './items-list.html',
  styleUrls: ['./items-list.scss'],
  imports: [CommonModule, RouterLink],
})
export class ItemsListComponent implements OnInit {
  items: MenuItem[] = [];
  isLoading = true;
  error = '';

  constructor(private itemsService: ItemsService) {}

  ngOnInit(): void {
    this.loadItems();
  }

  loadItems(): void {
    this.isLoading = true;
    this.error = '';

    this.itemsService.getItems().subscribe({
      next: (data: MenuItem[]) => {
        this.items = data;
        this.isLoading = false;
      },
      error: (err: unknown) => {
        console.error(err);
        this.error = 'Failed to load menu.';
        this.isLoading = false;
      },
    });
  }
}
