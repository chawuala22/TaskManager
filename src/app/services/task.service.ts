import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';
import { StorageService } from './storage.service';
import { Task, TaskStatus } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly STORAGE_KEY = 'tasks';
  private readonly CURRENT_USER = 'user';

  constructor(private storageService: StorageService) {}

  getAllTasks(): Observable<Task[]> {
    return this.storageService.get(this.STORAGE_KEY).pipe(
      map((tasks: Task[] | null) => tasks || []),
      catchError(() => of([]))
    );
  }

  getActiveTasks(): Observable<Task[]> {
    return this.getAllTasks().pipe(
      map(tasks => tasks.filter(task => !task.isDeleted))
    );
  }

  getTasksByStatus(status: TaskStatus): Observable<Task[]> {
    return this.getActiveTasks().pipe(
      map(tasks => tasks.filter(task => task.status === status))
    );
  }

  getTaskById(id: string): Observable<Task | undefined> {
    return this.getAllTasks().pipe(
      map(tasks => tasks.find(task => task.id === id))
    );
  }

  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'createdBy' | 'isDeleted'>): Observable<Task> {
    return this.getAllTasks().pipe(
      switchMap(tasks => {
        const newTask: Task = {
          ...task,
          id: this.generateId(),
          isDeleted: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: this.CURRENT_USER
        };
        const updatedTasks = [...(tasks || []), newTask];
        return this.storageService.set(this.STORAGE_KEY, updatedTasks).pipe(
          map(() => newTask)
        );
      })
    );
  }

  updateTask(id: string, updates: Partial<Task>): Observable<Task | undefined> {
    return this.getAllTasks().pipe(
      switchMap(tasks => {
        const taskIndex = tasks.findIndex(task => task.id === id);
        if (taskIndex === -1) {
          return of(undefined);
        }
        
        const updatedTask: Task = {
          ...tasks[taskIndex],
          ...updates,
          id: tasks[taskIndex].id,
          createdAt: tasks[taskIndex].createdAt,
          createdBy: tasks[taskIndex].createdBy,
          updatedAt: new Date().toISOString()
        };
        
        const updatedTasks = [...tasks];
        updatedTasks[taskIndex] = updatedTask;
        
        return this.storageService.set(this.STORAGE_KEY, updatedTasks).pipe(
          map(() => updatedTask)
        );
      })
    );
  }

  deleteTask(id: string): Observable<boolean> {
    return this.updateTask(id, { isDeleted: true }).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }

  changeTaskStatus(id: string, status: TaskStatus): Observable<Task | undefined> {
    return this.updateTask(id, { status });
  }

  getUpcomingTasks(hours: number = 48): Observable<Task[]> {
    const now = new Date();
    const futureDate = new Date(now.getTime() + hours * 60 * 60 * 1000);
    
    return this.getActiveTasks().pipe(
      map(tasks => 
        tasks.filter(task => {
          if (!task.dueDate || task.status === TaskStatus.COMPLETED) {
            return false;
          }
          const dueDate = new Date(task.dueDate);
          return dueDate >= now && dueDate <= futureDate;
        })
      )
    );
  }

  searchTasks(query: string): Observable<Task[]> {
    if (!query.trim()) {
      return this.getActiveTasks();
    }
    
    const lowerQuery = query.toLowerCase();
    return this.getActiveTasks().pipe(
      map(tasks => 
        tasks.filter(task => 
          task.title.toLowerCase().includes(lowerQuery) ||
          task.description.toLowerCase().includes(lowerQuery)
        )
      )
    );
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
