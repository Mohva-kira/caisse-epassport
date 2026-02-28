import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { NgIcon, NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroUser } from '@ng-icons/heroicons/outline';

@Component({
  selector: 'app-recapitulatif-modal',
  standalone: true,
  imports: [CommonModule, NgIconComponent],
  providers: [provideIcons({ heroUser })],
  templateUrl: './recapitulatif-modal.html',
  styleUrl: './recapitulatif-modal.css'
})
export class RecapitulatifModal {
  @Input() isOpen: boolean = false;
  @Input() user: any;
  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<void>();

  ngOnInit() {
    console.log('user recapitulatif', this.user);
  }

  onClose() {
    this.close.emit();
  }

  onConfirm() {
    this.confirm.emit();
  }
}
