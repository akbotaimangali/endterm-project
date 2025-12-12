// src/app/services/items.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export interface MenuItem {
  id: string;
  name: string;
  thumb: string;
}

/** Доп. мета к десерту */
export interface DessertMeta {
  calories: number;
  portion: string;
  taste: string;
}

/** Сырой ответ от API для деталей */
interface RawMealDetails {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
  strCategory: string;
  strArea: string | null;
  strTags: string | null;
  strInstructions: string;

  strIngredient1?: string | null;
  strIngredient2?: string | null;
  strIngredient3?: string | null;
  strIngredient4?: string | null;
  strIngredient5?: string | null;
  strIngredient6?: string | null;
  strIngredient7?: string | null;
  strIngredient8?: string | null;
}

/** Детали, которые реально используем в приложении */
export interface MealDetails {
  id: string;
  name: string;
  thumb: string;
  category: string;
  area: string;
  tags: string[];
  description: string;   // текст "About this dessert" (без рецепта)
  flavorNotes: string[]; // ингредиенты как вкусовые ноты
  meta: DessertMeta;     // калории, порция, вкус
}

@Injectable({
  providedIn: 'root',
})
export class ItemsService {
  private apiBase = 'https://www.themealdb.com/api/json/v1/1';

  constructor(private http: HttpClient) {}

  /** Список десертов по категории Dessert */
  getDesserts(): Observable<MenuItem[]> {
    const url = `${this.apiBase}/filter.php?c=Dessert`;
    console.log('[ItemsService] GET', url);

    return this.http
      .get<{ meals: { idMeal: string; strMeal: string; strMealThumb: string }[] | null }>(url)
      .pipe(
        map((res) => {
          const meals = res.meals ?? [];
          console.log('[ItemsService] getDesserts response meals:', meals.length);
          return meals.map((m) => ({
            id: m.idMeal,
            name: m.strMeal,
            thumb: m.strMealThumb,
          }));
        })
      );
  }

  /** Старый метод для совместимости (items-list.ts всё ещё зовёт getItems) */
  getItems(): Observable<MenuItem[]> {
    return this.getDesserts();
  }

  /** Поиск десертов через search.php?s=... */
  searchDesserts(query: string): Observable<MenuItem[]> {
    const trimmed = query.trim();
    if (!trimmed) {
      console.log('[ItemsService] searchDesserts with empty query → getDesserts()');
      return this.getDesserts();
    }

    const url = `${this.apiBase}/search.php?s=${encodeURIComponent(trimmed)}`;
    console.log('[ItemsService] GET', url);

    return this.http
      .get<{ meals: any[] | null }>(url)
      .pipe(
        map((res) => {
          const meals = res.meals ?? [];
          console.log('[ItemsService] searchDesserts raw meals:', meals.length);

          // Берём только те, у кого категория Dessert
          const desserts = meals
            .filter((m) => m.strCategory === 'Dessert')
            .map((m) => ({
              id: m.idMeal as string,
              name: m.strMeal as string,
              thumb: m.strMealThumb as string,
            }));

          console.log('[ItemsService] searchDesserts filtered desserts:', desserts.length);
          return desserts;
        })
      );
  }

  /** Детали десерта (для /items/:id) */
  getItemDetails(id: string): Observable<MealDetails | null> {
    const url = `${this.apiBase}/lookup.php?i=${id}`;
    console.log('[ItemsService] GET', url);

    return this.http
      .get<{ meals: RawMealDetails[] | null }>(url)
      .pipe(
        map((res) => {
          const meal = res.meals?.[0];
          if (!meal) {
            console.warn('[ItemsService] getItemDetails: no meal found for id', id);
            return null;
          }
          return mapMealDetails(meal);
        })
      );
  }
}

/* ---------- helpers ---------- */

function mapMealDetails(meal: RawMealDetails): MealDetails {
  const id = meal.idMeal;
  const name = meal.strMeal;
  const thumb = meal.strMealThumb;
  const category = meal.strCategory;
  const area = meal.strArea || 'Sweet kitchen';

  const tags =
    meal.strTags
      ?.split(',')
      .map((t) => t.trim())
      .filter(Boolean) ?? [];

  const description = `"${name}" brings a warm, calm café mood to your table.`;

  const rawIngredients = [
    meal.strIngredient1,
    meal.strIngredient2,
    meal.strIngredient3,
    meal.strIngredient4,
    meal.strIngredient5,
    meal.strIngredient6,
    meal.strIngredient7,
    meal.strIngredient8,
  ];

  const flavorNotes = rawIngredients
    .filter((ing): ing is string => !!ing && ing.trim().length > 0)
    .map((ing) => ing.trim());

  const meta = buildDessertMeta(name);

  return {
    id,
    name,
    thumb,
    category,
    area,
    tags,
    description,
    flavorNotes,
    meta,
  };
}

function buildDessertMeta(name: string): DessertMeta {
  const len = name.length;

  const calories = 280 + ((len * 13) % 140); // 280–420 kcal

  const portions = ['1 portion', '1 slice', 'Mini plate', 'Sharing plate'];
  const portion = portions[len % portions.length];

  const tastes = [
    'Sweet • Creamy',
    'Fruity • Light',
    'Rich • Chocolate',
    'Nutty • Warm',
  ];
  const taste = tastes[len % tastes.length];

  return {
    calories,
    portion,
    taste,
  };
}
