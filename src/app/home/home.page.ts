import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, 
  IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent,
  IonButton, IonIcon, IonLabel, IonSearchbar, 
  IonSegment, IonSegmentButton, IonBadge, IonButtons, ModalController
} from '@ionic/angular/standalone';
import { add, create, calendar, checkmark, time, trash } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { Task, TaskStatus } from '../models/task.model';
import { TaskService } from '../services/task.service';
import { TaskModalComponent } from '../components/task-modal/task-modal.component';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonCard, IonCardHeader, IonCardSubtitle, IonCardTitle, IonCardContent,
    IonButton, IonIcon, IonLabel, IonSearchbar,
    IonSegment, IonSegmentButton, IonBadge, IonButtons
  ],
  standalone: true
})
export class HomePage implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  upcomingTasks: Task[] = [];
  searchQuery: string = '';
  selectedFilter: string = 'all';
  showUpcoming: boolean = false;
  TaskStatus = TaskStatus;

  constructor(
    private taskService: TaskService,
    private modalController: ModalController
  ) {
    addIcons({ add, create, calendar, checkmark, time, trash });
  }

  ngOnInit() {
    this.loadTasks();
    this.loadUpcomingTasks();
  }

  loadTasks() {
    this.taskService.getActiveTasks().subscribe(tasks => {
      this.tasks = tasks;
      this.applyFilters();
    });
  }

  loadUpcomingTasks() {
    this.taskService.getUpcomingTasks(48).subscribe(tasks => {
      this.upcomingTasks = tasks;
    });
  }

  applyFilters() {
    let filtered = [...this.tasks];

    if (this.searchQuery.trim()) {
      this.taskService.searchTasks(this.searchQuery).subscribe(tasks => {
        filtered = tasks;
        this.applyStatusFilter(filtered);
      });
    } else {
      this.applyStatusFilter(filtered);
    }
  }

  applyStatusFilter(tasks: Task[]) {
    switch (this.selectedFilter) {
      case 'pending':
        this.filteredTasks = tasks.filter(t => t.status === TaskStatus.PENDING);
        break;
      case 'completed':
        this.filteredTasks = tasks.filter(t => t.status === TaskStatus.COMPLETED);
        break;
      case 'postponed':
        this.filteredTasks = tasks.filter(t => t.status === TaskStatus.POSTPONED);
        break;
      default:
        this.filteredTasks = tasks;
    }
  }

  onSearchChange(event: any) {
    this.searchQuery = event.detail.value;
    this.applyFilters();
  }

  onFilterChange(event: any) {
    this.selectedFilter = event.detail.value;
    this.applyFilters();
  }

  toggleUpcomingView() {
    this.showUpcoming = !this.showUpcoming;
  }

  async openTaskModal(task?: Task) {
    const modal = await this.modalController.create({
      component: TaskModalComponent,
      componentProps: { task },
      breakpoints: [0.5, 0.8, 1],
      initialBreakpoint: 1
    });

    modal.onDidDismiss().then(() => {
      this.loadTasks();
      this.loadUpcomingTasks();
    });

    await modal.present();
  }

  changeTaskStatus(task: Task, status: TaskStatus) {
    this.taskService.changeTaskStatus(task.id, status).subscribe(() => {
      this.loadTasks();
      this.loadUpcomingTasks();
    });
  }

  deleteTask(task: Task) {
    this.taskService.deleteTask(task.id).subscribe(() => {
      this.loadTasks();
      this.loadUpcomingTasks();
    });
  }

  getStatusColor(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.PENDING:
        return 'warning';
      case TaskStatus.COMPLETED:
        return 'success';
      case TaskStatus.POSTPONED:
        return 'danger';
      default:
        return 'medium';
    }
  }

  getStatusLabel(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.PENDING:
        return 'Pendiente';
      case TaskStatus.COMPLETED:
        return 'Completada';
      case TaskStatus.POSTPONED:
        return 'Pospuesta';
      default:
        return status;
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  isOverdue(dueDate?: string): boolean {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  }
}
