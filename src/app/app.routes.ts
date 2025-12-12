import { Routes } from '@angular/router';

import { HomeComponent } from './home/home';
import { Menu } from './menu/menu';
import { FavoritesComponent } from './favorites/favorites';
import { ProfileComponent } from './profile/profile';
import { LoginComponent } from './login/login';
import { SignupComponent } from './signup/signup';
import { ItemDetailsComponent } from './items/item-details/item-details';

import { AuthGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },

  { path: 'menu', component: Menu },
  { path: 'favorites', component: FavoritesComponent },

  // ✅ protected route
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },

  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },

  { path: 'items/:id', component: ItemDetailsComponent },

  { path: '**', redirectTo: '' },
];
