export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskStatus = 'To-do' | 'In Progress' | 'Done';

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  userId: number;
}

export interface DashboardStats {
  total: number;
  completed: number;
  pending: number;
  highPriority: number;
}
