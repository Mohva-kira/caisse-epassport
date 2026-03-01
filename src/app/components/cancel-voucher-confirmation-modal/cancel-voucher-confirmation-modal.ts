import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule, DatePipe } from '@angular/common';
import { formatDate as formatDateUtil } from '../../utils/indes';

@Component({
  selector: 'app-cancel-voucher-confirmation-modal',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './cancel-voucher-confirmation-modal.html',
  styleUrl: './cancel-voucher-confirmation-modal.css'
})
export class CancelVoucherConfirmationModal {
  voucher: any;
  isConfirming: boolean = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<CancelVoucherConfirmationModal>
  ) {
    console.log('Données injectées dans le modal de confirmation:', data);
    this.voucher = data?.voucher || data?.operation || data;
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
    this.cdr.markForCheck();
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    let myDate = new Date(dateString);
    return formatDateUtil(myDate);
  }

  formatAmount(amount: any): string {
    if (!amount) return '0';
    return Number(amount).toLocaleString('fr-FR');
  }

  getTypePassportLabel(type: string): string {
    if (!type) return 'N/A';
    const types: { [key: string]: string } = {
      'R': 'Normal',
      'D': 'Diplomatique',
      'S': 'Services'
    };
    return types[type] || type;
  }

  getTypeVoucherLabel(type: string): string {
    if (!type) return 'N/A';
    const types: { [key: string]: string } = {
      'N': 'Normal',
      'U': 'Urgent'
    };
    return types[type] || type;
  }

  getStatusLabel(status: string): string {
    if (!status) return 'N/A';
    const statuses: { [key: string]: string } = {
      'CONFIRMED': 'Confirmé',
      'PENDING': 'En attente',
      'CANCELLED': 'Annulé',
      'CANCELED': 'Annulé',
      'NOT_GENERATED': 'Non généré',
      'VALIDE': 'Valide'
    };
    return statuses[status] || status;
  }

  getStatusClass(status: string): string {
    if (!status) return 'text-gray-600';
    const classes: { [key: string]: string } = {
      'CONFIRMED': 'text-green-600',
      'PENDING': 'text-yellow-600',
      'CANCELLED': 'text-red-600',
      'CANCELED': 'text-red-600',
      'NOT_GENERATED': 'text-orange-600',
      'VALIDE': 'text-blue-600'
    };
    return classes[status] || 'text-gray-600';
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onConfirm(): void {
    this.isConfirming = true;
    this.cdr.detectChanges();
    this.dialogRef.close(true);
  }
}
