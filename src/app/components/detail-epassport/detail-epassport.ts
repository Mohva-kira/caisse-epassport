import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { formatDate } from '../../utils/indes';
import { EpassportService } from '../../pages/epassport/epassport-service';
import { ToastService } from '../toast-component/toats-service';
import { apiurl } from '../../constants/fields';
import { PaymentReferenceModal } from '../payment-reference-modal/payment-reference-modal';
import { Direction } from '@angular/cdk/bidi';

@Component({
  selector: 'app-detail-epassport',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './detail-epassport.html',
  styleUrl: './detail-epassport.css'
})
export class DetailEpassport {
  operation: any;
  voucher: any;
  creditAccount: any;
  debitAccount: any;
  apiUrl: any = apiurl;
  isConfirming: boolean = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<DetailEpassport>,
    private epassportService: EpassportService,
    private toastService: ToastService,
    private dialog: MatDialog
  ) {
    console.log('Données injectées dans le dialogue:', data);
    this.operation = data?.operation || data;
    this.voucher = this.operation?.epassport_voucher;
    this.creditAccount = this.operation?.credit_account;
    this.debitAccount = this.operation?.debit_account;

    console.log('Données du voucher:', this.voucher);
    console.log('Données de l\'opération:', this.operation?.status);
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
    this.cdr.markForCheck();
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    let myDate = new Date(dateString);
    return formatDate(myDate);
  }

  formatDateTime(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  }

  formatAmount(amount: any): string {
    if (!amount) return '0';
    return Number(amount).toLocaleString('fr-FR');
  }

  formatAccountNumber(accountNumber: string): string {
    if (!accountNumber) return '';
    // Formater le numéro de compte avec des tirets tous les 5 caractères
    return accountNumber.replace(/(.{5})/g, '$1-').replace(/-$/, '');
  }

  getAccountHolderName(account: any): string {
    if (!account) return 'N/A';
    // Si le compte a un agent, utiliser le nom de l'agent
    if (account.agent) {
      return `${account.agent.firstname || ''} ${account.agent.lastname || ''}`.trim() || account.alias || 'Système';
    }
    // Sinon utiliser l'alias ou "Système"
    return account.alias || 'Système';
  }

  getTypePassportLabel(type: string): string {
    const types: { [key: string]: string } = {
      'R': 'Normal',
      'D': 'Diplomatique',
      'S': 'Services'
    };
    return types[type] || type;
  }

  getTypeVoucherLabel(type: string): string {
    const types: { [key: string]: string } = {
      'N': 'Normal',
      'U': 'Urgent'
    };
    return types[type] || type;
  }

  getStatusLabel(status: string): string {
    const statuses: { [key: string]: string } = {
      'CONFIRMED': 'Confirmé',
      'PENDING': 'En attente',
      'CANCELLED': 'Annulé'
    };
    return statuses[status] || status;
  }

  getOperationStatusLabel(status: string): string {
    const statuses: { [key: string]: string } = {
      'SUCCES': 'Réussie',
      'SUCCESS': 'Réussie',
      'FAILED': 'Échouée',
      'PENDING': 'En attente',
      'CANCELLED': 'Annulée'
    };
    return statuses[status] || status;
  }

  getStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'CONFIRMED': 'text-green-600',
      'PENDING': 'text-yellow-600',
      'CANCELLED': 'text-red-600',
      'SUCCES': 'text-green-600',
      'SUCCESS': 'text-green-600',
      'FAILED': 'text-red-600'
    };
    return classes[status] || 'text-gray-600';
  }

  close() {
    this.dialogRef.close();
  }

  downloadQR() {
   this.epassportService.confirm_and_print_epassport_voucher({
    voucher: this.voucher.voucher,
    agent: this.epassportService.user?.agent?.id
   }).subscribe({
    next: (res) => {
      console.log('Voucher epassport téléchargé:', res.data.fileNameSingle);
      window.open(this.apiUrl + 'download/receipt/'  + res.data.fileNameSingle, '_blank');
    },
    error: (err) => {
      console.error('Erreur lors du téléchargement du voucher epassport:', err);
    }
   });
  }

  openConfirmAndPrintModal(): void {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }

    if(this.operation?.status === 'NOT_GENERATED'){
      this.toastService.show('Voucher non généré, veuillez regénérer le voucher', 'info');
      this.regenererVoucher();
      return;
    }

    if(this.operation?.status === 'CONFIRMED'){
      this.toastService.show('Reimpression du voucher en cours...', 'info');
      this.confirmAndPrint(this.operation?.payment_reference);
      return;
    }
    const dialogRef = this.dialog.open(PaymentReferenceModal, {
      width: '560px',
      maxWidth: '90vw',
      data: {},
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((paymentReference: string | undefined) => {
      if (paymentReference) {
        this.confirmAndPrint(paymentReference);
      }
    });
  }

  confirmAndPrint(paymentReference: string): void {
    this.isConfirming = true;
    this.cdr.detectChanges();

    this.epassportService.confirm_and_print_epassport_voucher({
      voucher_code: this.operation.code,
      agent_id: this.epassportService.user?.agent?.id,
      payment_reference: paymentReference
    }).subscribe({
      next: (res) => {
        this.isConfirming = false;
        console.log('Voucher epassport confirmé et imprimé:', res.data);
        
        // Afficher le message de succès
        this.toastService.show('Voucher confirmé et imprimé avec succès !', 'success');
        
        // Ouvrir le reçu dans un nouvel onglet
        if (res.data?.fileNameSingle) {
          window.open(this.apiUrl + 'download/receipt/' + res.data.fileNameSingle, '_blank');
        }
        
        // Mettre à jour le statut du voucher localement
        if (this.operation) {
          this.operation.status = 'confirmed';
        }
        
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isConfirming = false;
        console.error('Erreur lors de la confirmation et de l\'impression:', err);
        const errorMessage = err?.error?.message || err?.message || 'Une erreur est survenue lors de la confirmation';
        this.toastService.show('Erreur : ' + errorMessage, 'error');
        this.cdr.detectChanges();
      }
    });
  }

  regenererVoucher(): void {
    this.isConfirming = true;
    this.cdr.detectChanges();
    this.epassportService.regenerer_epassport_voucher({
      voucher_id: this.operation.id,
      agent_id: this.epassportService.user?.agent?.id
    }).subscribe({
      next: (res) => {
        this.isConfirming = false;
        console.log('Voucher epassport régénéré:', res.data);
        this.toastService.show('Voucher régénéré avec succès !', 'success');
        this.cdr.detectChanges();
      }
    });
  }
}
