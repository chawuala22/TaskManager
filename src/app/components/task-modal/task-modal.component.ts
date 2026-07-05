import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent,
  IonItem, IonLabel, IonInput, IonTextarea, IonSelect, IonSelectOption,
  IonDatetime, IonIcon, ModalController
} from '@ionic/angular/standalone';
import { close } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { Task, TaskStatus } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-modal',
  templateUrl: './task-modal.component.html',
  styleUrls: ['./task-modal.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent,
    IonItem, IonLabel, IonInput, IonTextarea, IonSelect, IonSelectOption,
    IonDatetime, IonIcon
  ],
  standalone: true
})
export class TaskModalComponent {
  @Input() task?: Task;
  
  title: string = '';
  description: string = '';
  status: TaskStatus = TaskStatus.PENDING;
  dueDate: string = '';
  TaskStatus = TaskStatus;

  constructor(
    private modalController: ModalController,
    private taskService: TaskService
  ) {
    addIcons({ close });
  }

  ngOnInit() {
    if (this.task) {
      this.title = this.task.title;
      this.description = this.task.description;
      this.status = this.task.status;
      this.dueDate = this.task.dueDate || '';
    }
  }

  save() {
    if (!this.title.trim()) {
      return;
    }

    if (this.task) {
      this.taskService.updateTask(this.task.id, {
        title: this.title,
        description: this.description,
        status: this.status,
        dueDate: this.dueDate || undefined
      }).subscribe(() => this.dismiss());
    } else {
      this.taskService.createTask({
        title: this.title,
        description: this.description,
        status: this.status,
        dueDate: this.dueDate || undefined
      }).subscribe(() => this.dismiss());
    }
  }

  dismiss() {
    this.modalController.dismiss();
  }
}
