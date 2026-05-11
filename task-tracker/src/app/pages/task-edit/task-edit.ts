import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TaskFormComponent } from '../../components/task-form/task-form';
import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-edit-page',
  standalone: true,
  imports: [TaskFormComponent],
  template: '<h2>Edit Task</h2><app-task-form [initialTask]="task" submitLabel="Update Task" (formSubmit)="update($event)" />',
})
export class TaskEditPageComponent implements OnInit {
  task: Task | null = null;

  constructor(private route: ActivatedRoute, private taskService: TaskService, private router: Router) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.taskService.getTask(id).subscribe((task) => (this.task = task));
  }

  update(payload: Partial<Task>) {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.taskService.updateTask(id, payload).subscribe(() => {
      this.taskService.notifyRefresh();
      this.router.navigate(['/tasks']);
    });
  }
}
