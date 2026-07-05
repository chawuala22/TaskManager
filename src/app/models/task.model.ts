export enum TaskStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  POSTPONED = 'postponed'
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  dueDate?: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}
