import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
// Source - https://stackoverflow.com/a/77366610
// Posted by Chandra Sekhar
// Retrieved 2026-03-01, License - CC BY-SA 4.0

import { MatButtonModule } from '@angular/material/button'
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-activate-modal',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatDialogModule, MatIconModule, MatFormFieldModule, MatInputModule],
  templateUrl: './activate-modal.html',
  styleUrl: './activate-modal.css'
})
export class ActivateModal {
  @Input() title = 'Confirmation';
  @Input() message = 'Voulez-vous continuer ?';
  @Input() action: 'activate' | 'block' = 'activate';
  @Input() actionText?: string;
  @Input() cancelText?: string;
  @Input() icon?: string;
  @Input() isOpen: boolean = false;

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  @Input() disabled = false;


  ngOnInit() {
    // console.log("disabled", this.disabled );
  }

  ngAfterViewInit() {
    // console.log("disabled after", this.disabled );
  }
  ngOnChanges() {
    // console.log("disabled changes", this.disabled );
  }
  onConfirm() {
    // console.log("disabled onConfirm", this.disabled );
 
      this.confirm.emit();

  }
  onCancel() {
    this.cancel.emit();
  }
}
