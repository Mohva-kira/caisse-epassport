import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Toast {
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private isVisibleSubject = new BehaviorSubject<boolean>(false);
  private currentToastSubject = new BehaviorSubject<Toast | null>(null);

  public isVisible$ = this.isVisibleSubject.asObservable();
  public currentToast$ = this.currentToastSubject.asObservable();

  private hideTimeout?: any;

  show(message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info', duration: number = 3000) {
    // Clear existing timeout
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
    }

    // Set the new toast
    const toast: Toast = { message, type };
    this.currentToastSubject.next(toast);
    this.isVisibleSubject.next(true);

    // Auto-hide after duration
    this.hideTimeout = setTimeout(() => {
      this.hide();
    }, duration);
  }

  hide() {
    this.isVisibleSubject.next(false);
    
    // Clear the toast after animation completes
    setTimeout(() => {
      this.currentToastSubject.next(null);
    }, 300);

    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = undefined;
    }
  }

  success(message: string, duration?: number) {
    this.show(message, 'success', duration);
  }

  error(message: string, duration?: number) {
    this.show(message, 'error', duration);
  }

  info(message: string, duration?: number) {
    this.show(message, 'info', duration);
  }

  warning(message: string, duration?: number) {
    this.show(message, 'warning', duration);
  }
}