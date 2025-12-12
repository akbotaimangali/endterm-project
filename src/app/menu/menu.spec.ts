import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Menu } from './menu'; // <-- ВАЖНО: именно MenuComponent
import { ItemsService } from '../services/items.service';
import { of } from 'rxjs';

// мок-сервис вместо реального API
class MockItemsService {
  getItems() {
    return of([]);
  }
}

describe('MenuComponent', () => {
  let component: Menu;
  let fixture: ComponentFixture<Menu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Menu], // standalone component
      providers: [{ provide: ItemsService, useClass: MockItemsService }],
    }).compileComponents();

    fixture = TestBed.createComponent(Menu);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create menu component', () => {
    expect(component).toBeTruthy();
  });
});
