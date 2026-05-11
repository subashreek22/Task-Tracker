import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, distinctUntilChanged, map, startWith, switchMap, tap } from 'rxjs/operators';
import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

interface TaskDetailViewModel {
  task: Task | null;
  loading: boolean;
  error: string;
}

@Component({
  selector: 'app-task-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.css',
})
export class TaskDetailPageComponent {
  // Route-driven VM stream ensures every /tasks/:id navigation is handled, even on component reuse.
  readonly vm$: Observable<TaskDetailViewModel>;

  constructor(private route: ActivatedRoute, private taskService: TaskService) {
    this.vm$ = this.route.paramMap.pipe(
      map((params) => Number(params.get('id'))),
      distinctUntilChanged(),
      tap((id) => console.debug('[TaskDetail] route param id changed:', id)),
      switchMap((id) => {
        if (!Number.isFinite(id) || id <= 0) {
          console.debug('[TaskDetail] invalid task id, skipping request');
          return of({ task: null, loading: false, error: 'Invalid task ID.' });
        }

        console.debug('[TaskDetail] request start for task id:', id);
        return this.taskService.getTask(id).pipe(
          map((task) => ({ task, loading: false, error: '' })),
          tap(() => console.debug('[TaskDetail] request success for task id:', id)),
          catchError((err) => {
            const message = err?.error?.message;
            const error = Array.isArray(message)
              ? message.join(', ')
              : (message ?? 'Unable to load task.');
            console.debug('[TaskDetail] request error for task id:', id, err);
            return of({ task: null, loading: false, error });
          }),
          startWith({ task: null, loading: true, error: '' }),
        );
      }),
      tap((vm) => console.debug('[TaskDetail] vm update:', vm)),
    );
  }

  isDeadlineNear(dueDate: string): boolean {
    const due = new Date(dueDate).getTime();
    return due - Date.now() <= 48 * 60 * 60 * 1000;
  }
}
