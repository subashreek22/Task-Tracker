import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject, map } from 'rxjs';
import { tap } from 'rxjs/operators';
import { DashboardStats, Task } from '../models/task.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly api = `${environment.apiBaseUrl}/tasks`;
  private readonly refreshSubject = new Subject<void>();
  readonly refresh$ = this.refreshSubject.asObservable();

  constructor(private http: HttpClient) {}

  getTasks(query: Record<string, string> = {}): Observable<Task[]> {
    let params = new HttpParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value) params = params.set(key, value);
    });

    return this.http.get<{ data: Task[] }>(this.api, { params }).pipe(map((res) => res.data));
  }

  getTask(id: number): Observable<Task> {
    console.debug('[TaskService] GET task request:', id);
    return this.http.get<{ data: Task }>(`${this.api}/${id}`).pipe(
      tap((res) => console.debug('[TaskService] GET task response:', id, res)),
      map((res) => res.data),
    );
  }

  createTask(payload: Partial<Task>): Observable<Task> {
    return this.http.post<{ data: Task }>(this.api, payload).pipe(map((res) => res.data));
  }

  updateTask(id: number, payload: Partial<Task>): Observable<Task> {
    return this.http.patch<{ data: Task }>(`${this.api}/${id}`, payload).pipe(map((res) => res.data));
  }

  deleteTask(id: number): Observable<{ message: string }> {
    return this.http
      .delete<{ data: { message: string } }>(`${this.api}/${id}`)
      .pipe(map((res) => res.data));
  }

  getStats(): Observable<DashboardStats> {
    console.debug('[TaskService] GET dashboard stats request');
    return this.http.get<{ data: DashboardStats }>(`${this.api}/stats`).pipe(
      tap((res) => console.debug('[TaskService] GET dashboard stats response', res)),
      map((res) => res.data),
    );
  }

  notifyRefresh() {
    this.refreshSubject.next();
  }
}
