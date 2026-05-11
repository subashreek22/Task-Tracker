import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { TaskListComponent } from '../../components/task-list/task-list';

@Component({
  selector: 'app-tasks-page',
  standalone: true,
  imports: [CommonModule, FormsModule, TaskListComponent],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class TasksPageComponent implements OnInit, OnDestroy {
  tasks: Task[] = [];
  loading = false;
  error = '';
  search = '';
  priority = '';
  status = '';
  sortBy: 'createdAt' | 'dueDate' | 'priority' = 'createdAt';
  sortOrder: 'ASC' | 'DESC' = 'DESC';
  private refreshSub?: Subscription;
  private loadSub?: Subscription;
  private searchDebounce?: ReturnType<typeof setTimeout>;
  private loadRequestId = 0;

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.resetFilters();
    this.refreshSub = this.taskService.refresh$.subscribe(() => this.loadTasks());
  }

  loadTasks() {
    const requestId = ++this.loadRequestId;
    const query = {
      search: this.search,
      priority: this.priority,
      status: this.status,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder,
    };

    this.error = '';
    this.loading = true;
    this.loadSub?.unsubscribe();
    this.loadSub = this.taskService
      .getTasks(query)
      .pipe(
        finalize(() => {
          if (requestId === this.loadRequestId) this.loading = false;
        }),
      )
      .subscribe({
        next: (tasks) => {
          if (requestId !== this.loadRequestId) return;
          this.tasks = tasks;
        },
        error: (err: HttpErrorResponse) => {
          if (requestId !== this.loadRequestId) return;
          this.tasks = [];
          const message = err?.error?.message;
          this.error = Array.isArray(message)
            ? message.join(', ')
            : (message ?? 'Unable to load tasks.');
        },
      });
  }

  resetFilters() {
    this.search = '';
    this.priority = '';
    this.status = '';
    this.sortBy = 'createdAt';
    this.sortOrder = 'DESC';
    this.loadTasks();
  }

  deleteTask(id: number) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    this.taskService.deleteTask(id).subscribe(() => {
      this.taskService.notifyRefresh();
      this.loadTasks();
    });
  }

  ngOnDestroy(): void {
    if (this.searchDebounce) clearTimeout(this.searchDebounce);
    this.loadSub?.unsubscribe();
    this.refreshSub?.unsubscribe();
  }

  get emptyMessage(): string {
    return this.search.trim() ? 'Task is not found' : 'No tasks found.';
  }

  onSearchChange() {
    if (this.searchDebounce) clearTimeout(this.searchDebounce);
    this.searchDebounce = setTimeout(() => this.loadTasks(), 250);
  }

  onFilterChange() {
    this.loadTasks();
  }
}
