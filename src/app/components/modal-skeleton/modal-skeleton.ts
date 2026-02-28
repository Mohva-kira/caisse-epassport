import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-modal-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal-skeleton.html',
  styleUrl: './modal-skeleton.css'
})
export class ModalSkeleton {
  @Input() isVisible: boolean = false;
  @Input() showProgress: boolean = false;
  @Input() progressValue: number = 45;

  constructor() {
    // Animation de progression optionnelle
    if (this.showProgress) {
      this.animateProgress();
    }
  }

  private animateProgress(): void {
    const interval = setInterval(() => {
      if (this.progressValue < 90) {
        this.progressValue += Math.random() * 10;
      } else {
        clearInterval(interval);
      }
    }, 500);
  }
}