import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TaskFormComponent } from '../../components/task-form/task-form';
import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-create-page',
  standalone: true,
  imports: [CommonModule, TaskFormComponent],
  template: `
    <h2>Create Task</h2>
    <p class="hint">Required: title, priority, status, due date. Description is optional.</p>
    <p class="error" *ngIf="error">{{ error }}</p>
    <app-task-form submitLabel="Create Task" (formSubmit)="create($event)" />
  `,
  styles: [
    '.error { color: #dc2626; margin: 8px 0; } .hint { color: #374151; font-size: 13px; margin: 8px 0; }',
  ],
})
export class TaskCreatePageComponent {
  error = '';

  constructor(private taskService: TaskService, private router: Router) {}

  create(payload: Partial<Task>) {
    this.error = '';
    this.taskService.createTask(payload).subscribe({
      next: () => {
        this.taskService.notifyRefresh();
        this.router.navigate(['/tasks']);
      },
      error: (err: HttpErrorResponse) => {
        if (err.status === 401) {
          this.error = 'Session expired. Please login again.';
          return;
        }

        const message = err?.error?.message || err?.error?.data?.message;
        if (Array.isArray(message)) {
          this.error = message.join(', ');
          return;
        }
        if (typeof message === 'string') {
          this.error = message;
          return;
        }

        this.error =
          'Unable to create task. Check required fields: title, priority, status, due date.';
      },
    });
  }
}
