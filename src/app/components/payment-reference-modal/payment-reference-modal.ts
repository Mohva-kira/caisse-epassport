import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-payment-reference-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-reference-modal.html',
  styleUrl: './payment-reference-modal.css'
})
export class PaymentReferenceModal {
  paymentReference: string = '';
  errorMessage: string = '';

  constructor(
    public dialogRef: MatDialogRef<PaymentReferenceModal>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    // Validation
    if (!this.paymentReference || this.paymentReference.trim() === '') {
      this.errorMessage = 'Veuillez saisir la référence de paiement';
      return;
    }

    // Fermer la modale et retourner la référence
    this.dialogRef.close(this.paymentReference.trim());
  }
}
