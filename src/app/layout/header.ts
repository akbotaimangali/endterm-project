import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserAvatarComponent } from '../shared/user-avatar/user-avatar';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, UserAvatarComponent],
  templateUrl: './header.html',
  styleUrls: ['./header.scss'],
})
export class HeaderComponent {}
