import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
})
export class TaskFormComponent {
  private fb = inject(FormBuilder);

  @Input() submitLabel = 'Save Task';
  @Input() set initialTask(task: Task | null) {
    if (task) {
      this.form.patchValue({ ...task, dueDate: task.dueDate?.slice(0, 10) });
    }
  }
  @Output() formSubmit = new EventEmitter<Partial<Task>>();

  form = this.fb.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    description: [''],
    priority: ['Medium', [Validators.required]],
    status: ['To-do', [Validators.required]],
    dueDate: ['', [Validators.required]],
  });

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.formSubmit.emit(this.form.value as Partial<Task>);
  }
}
