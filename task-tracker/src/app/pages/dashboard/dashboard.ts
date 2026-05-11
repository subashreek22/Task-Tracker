import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { TaskService } from '../../services/task.service';
import { DashboardStats } from '../../models/task.model';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardPageComponent implements OnInit, OnDestroy {
  stats: DashboardStats = { total: 0, completed: 0, pending: 0, highPriority: 0 };
  loading = false;
  error = '';
  private refreshSub?: Subscription;
  private loadSub?: Subscription;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    console.debug('[Dashboard] ngOnInit');
    this.loadStats();
    this.refreshSub = this.taskService.refresh$.subscribe(() => this.loadStats());
  }

  ngOnDestroy(): void {
    this.loadSub?.unsubscribe();
    this.refreshSub?.unsubscribe();
  }

  loadStats() {
    console.debug('[Dashboard] loadStats start');
    this.loading = true;
    this.error = '';
    this.loadSub?.unsubscribe();
    this.loadSub = this.taskService
      .getStats()
      .pipe(
        finalize(() => {
          this.loading = false;
          console.debug('[Dashboard] loadStats finalize');
        }),
      )
      .subscribe({
        next: (stats) => {
          console.debug('[Dashboard] loadStats success', stats);
          this.stats = stats;
        },
        error: (err: HttpErrorResponse) => {
          console.debug('[Dashboard] loadStats error', err);
          const message = err?.error?.message;
          this.error = Array.isArray(message)
            ? message.join(', ')
            : (message ?? 'Unable to load dashboard counts.');
        },
      });
  }
}
