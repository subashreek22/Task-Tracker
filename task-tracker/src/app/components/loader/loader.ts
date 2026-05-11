import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: '<div class="loader" *ngIf="show">Loading...</div>',
  styleUrl: './loader.css',
})
export class LoaderComponent {
  @Input() show = false;
}
