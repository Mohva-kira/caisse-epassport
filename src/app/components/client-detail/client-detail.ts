import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule, DatePipe } from '@angular/common';
import { DepotServices } from '../../pages/depot/depot-services';
import { ToastService } from '../toast-component/toats-service';
import { Skeleton } from '../skeleton/skeleton';
import { isTokenExpiredPayload } from '../../auth-guard';

@Component({
  selector: 'app-client-detail',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    Skeleton,
  ],
  templateUrl: './client-detail.html',
  styleUrl: './client-detail.css',
})
export class ClientDetail {
  client: any = null;
  operations: any[] = [];
  isLoading: boolean = false;
  isLoadingOperations: boolean = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private cdr: ChangeDetectorRef,
    private depotService: DepotServices,
    private toastService: ToastService,
    private dialogRef: MatDialogRef<ClientDetail>
  ) {
    console.log('Données injectées dans le dialogue:', data);
    this.client = data?.client || data;
    this.isLoading = true;
  }

  ngOnInit() {
    console.log("Données du client:", this.client);
    this.loadOperations();
  }

  loadOperations() {
    if (!this.client?.id) {
      this.isLoading = false;
      this.cdr.detectChanges();
      return;
    }

    this.isLoadingOperations = true;
    this.depotService
      .get_operations_by_client({
        item_id: this.client.id,
        service_id: 0,
        account_number: '',
        page: 0,
        size: 5,
        start_date: null,
        end_date: null,
      })
      .subscribe({
        next: (res) => {
          console.log('Opérations récupérées:', res);
          this.operations = res?.data?.items || res?.data || [];
          this.isLoading = false;
          this.isLoadingOperations = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Erreur lors de la récupération des opérations:', err);
          isTokenExpiredPayload(err?.error || err);
          this.toastService.show(
            err?.error?.message || err?.message || "Erreur lors du chargement des opérations. Veuillez réessayer.",
            'error'
          );
          this.isLoading = false;
          this.isLoadingOperations = false;
          this.cdr.detectChanges();
        },
      });
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatAmount(amount: number | string): string {
    if (!amount) return '0';
    return new Intl.NumberFormat('fr-FR').format(Number(amount));
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      SUCCES: 'text-green-600',
      ECHEC: 'text-red-600',
      EN_ATTENTE: 'text-yellow-600',
      EN_COURS: 'text-blue-600',
    };
    return statusClasses[status] || 'text-gray-600';
  }

  getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      SUCCES: 'Succès',
      ECHEC: 'Échec',
      EN_ATTENTE: 'En attente',
      EN_COURS: 'En cours',
    };
    return statusLabels[status] || status;
  }

  getTypeClientLabel(type: string): string {
    const typeLabels: { [key: string]: string } = {
      PARTICULAR: 'Particulier',
      BUSINESS: 'Entreprise',
    };
    return typeLabels[type] || type;
  }

  closeDialog() {
    console.log('Fermer le dialogue');
    this.dialogRef?.close();
  }
}
