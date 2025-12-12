import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';


@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
  imports: [
    RouterLink,
    
  ],
})
export class HomeComponent {

  scrollToOverview() {
    document
      .getElementById('overview-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  scrollToAbout() {
    document
      .getElementById('about-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
