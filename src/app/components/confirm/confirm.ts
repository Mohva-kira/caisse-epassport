import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm.html',
  styleUrl: './confirm.css',
})
export class Confirm {
  @Input() text: string = 'Êtes-vous sûr de vouloir continuer ?';
  @Input() isVisible: boolean = true;
  @Output() onYes = new EventEmitter<void>();
  @Output() onNo = new EventEmitter<void>();

  handleYes(): void {
    this.onYes.emit();
  }

  handleNo(): void {
    this.onNo.emit();
  }

  onOverlayClick(event: Event): void {
    // Fermer la modal si on clique sur l'overlay
    this.handleNo();
  }
}
