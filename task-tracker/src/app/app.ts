import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Event, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { tap } from 'rxjs/operators';
import { NavbarComponent } from './components/navbar/navbar';
import { SidebarComponent } from './components/sidebar/sidebar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, SidebarComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  isAuthPage = true;

  constructor(private router: Router) {
    this.updateLayout(this.router.url);

    this.router.events
      .pipe(
        tap((event: Event) => {
          console.debug('[Router] event:', event.constructor.name, event);
        }),
      )
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          console.debug('[Router] navigation end:', event.urlAfterRedirects);
          this.updateLayout(event.urlAfterRedirects);
        }
      });
  }

  private updateLayout(url: string) {
    this.isAuthPage = url.startsWith('/login') || url.startsWith('/register') || url === '/';
  }
}
