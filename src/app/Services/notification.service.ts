import { Injectable } from '@angular/core';

export interface Toast {
  id: number;
  type: string;
  message: string;
  leaving?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  toasts: Toast[] = [];
  private nextId = 0;

  showNotification(type: string, message: string) {
    const toast: Toast = { id: this.nextId++, type, message };
    this.toasts = [...this.toasts, toast].slice(-4);
    setTimeout(() => this.dismiss(toast.id), 5000);
  }

  dismiss(id: number) {
    const t = this.toasts.find(x => x.id === id);
    if (!t || t.leaving) return;
    t.leaving = true;
    setTimeout(() => this.toasts = this.toasts.filter(x => x.id !== id), 300);
  }
}
