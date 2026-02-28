import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

@Component({
  selector: 'app-error',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './error.html',
  styleUrl: './error.css'
})
export class Error {
  @Input() isError: boolean = false;
  @Input() operation: string = '';
  @Input() message: string = '';
  @Input() showRetry: boolean = true;
  @Input() showClose: boolean = true;
  @Input() showTimestamp: boolean = false;
  
  @Output() retry = new EventEmitter<void>();
  @Output() close = new EventEmitter<void>();

  timestamp: Date = new Date();

  onRetry(): void {
    this.retry.emit();
  }

  onClose(): void {
    this.close.emit();
  }

  onOverlayClick(event: Event): void {
    // Fermer la modal si on clique sur l'overlay
    this.onClose();
  }
}
