import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AllFieldsFormComponent } from '../form-dialog/form-dialog.component';
import { DepotServices } from '../../pages/depot/depot-services';
import { AgentsService } from '../../pages/agents/agents-service';
import { ToastService } from '../toast-component/toats-service';
import { Skeleton } from '../skeleton/skeleton';
import { ModalSkeleton } from '../modal-skeleton/modal-skeleton';
import { isTokenExpiredPayload } from '../../auth-guard';
import { Direction } from '@angular/cdk/bidi';

@Component({
  selector: 'app-agent-detail',
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    AllFieldsFormComponent,
    Skeleton,
    ModalSkeleton,
  ],
  templateUrl: './agent-detail.html',
  styleUrl: './agent-detail.css',
})
export class AgentDetail {
  agent: any = null;
  operations: any[] = [];
  isLoading: boolean = false;
  isLoadingOperations: boolean = false;
  isSubmitting: boolean = false;
  showActivationForm: boolean = false;
  
  // Champs pour le formulaire d'activation
  activationFields: any[] = [
    {
      field_id: 'account_number',
      field_name: 'Numéro de compte',
      required: true,
      type: 'text',
      placeholder: 'Numéro de compte',
      icon: 'heroCreditCard',
      default: '',
    },
    {
      field_id: 'alias',
      field_name: 'Alias du compte',
      required: true,
      type: 'text',
      placeholder: 'Alias du compte',
      icon: 'heroBanknotes',
      default: '',
    },
    {
      field_id: 'account_type',
      field_name: 'Type de compte',
      required: true,
      type: 'select',
      placeholder: 'Type de compte',
      icon: 'heroCreditCard',
      default: 'CURRENT',
      options: [
        { value: 'CURRENT', label: 'Compte courant' },
        { value: 'SAVINGS', label: 'Compte épargne' },
      ],
    },
    {
      field_id: 'currency',
      field_name: 'Devise du compte',
      required: true,
      type: 'select',
      placeholder: 'Devise du compte',
      icon: 'heroCurrencyDollar',
      default: 'XOF',
      options: [
        { value: 'XOF', label: 'XOF' },
        { value: 'USD', label: 'USD' },
        { value: 'EUR', label: 'EUR' },
      ],
    },
    {
      field_id: 'status',
      field_name: 'Statut du compte',
      required: true,
      type: 'select',
      placeholder: 'Statut du compte',
      icon: 'heroCheckCircle',
      default: 'ACTIVE',
      options: [
        { value: 'ACTIVE', label: 'Actif' },
        { value: 'INACTIVE', label: 'Inactif' },
      ],
    },
    {
      field_id: 'opening_date',
      field_name: 'Date d\'ouverture du compte',
      required: true,
      type: 'date',
      placeholder: 'Date d\'ouverture du compte',
      icon: 'heroCalendar',
      default: null,
    },
  ];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private cdr: ChangeDetectorRef,
    private depotService: DepotServices,
    private agentsService: AgentsService,
    private toastService: ToastService,
    private dialogRef: MatDialogRef<AgentDetail>,
    private dialog: MatDialog
  ) {
    console.log('Données injectées dans le dialogue:', data);
    this.agent = data?.agent || data;
    this.isLoading = true;
  }

  ngOnInit() {
    console.log("Données de l'agent:", this.agent);
    this.checkAgentStatus();
  }

  checkAgentStatus() {
    // Vérifier si l'agent est actif (activate === true)
    if (this.agent?.activate === true) {
      this.loadOperations();
    } else {
      this.showActivationForm = true;
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  loadOperations() {
    if (!this.agent?.id) {
      this.isLoading = false;
      this.cdr.detectChanges();
      return;
    }

    this.isLoadingOperations = true;
    this.depotService
      .get_operations_by_agent({
        item_id: this.agent.id,
        page: 0,
        size: 5,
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

  openActivationForm() {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: null,
        action: 'add',
        type: 'activation',
        step: 0,
        fields: this.activationFields,
        onNextCall: this.submitActivation.bind(this),
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.cdr.detectChanges();
      }
    });
  }

  submitActivation(data: any) {
    console.log('Données d\'activation:', data);
    this.isSubmitting = true;
    this.dialog.closeAll();

    const activationPayload = {
      agent_id: this.agent?.id || 0,
      accountPayload: {
        account_number: data.account_number,
        alias: data.alias,
        account_type: data.account_type || 'CURRENT',
        currency: data.currency || 'XOF',
        status: data.status || 'ACTIVE',
        opening_date: data.opening_date ? new Date(data.opening_date).toISOString() : new Date().toISOString(),
      },
    };

    // Appeler le service pour activer l'agent
    this.agentsService.validate_agent(activationPayload).subscribe({
      next: (res) => {
        console.log('Agent activé avec succès:', res);
        this.toastService.show('Agent activé avec succès.', 'success');
        this.isSubmitting = false;
        this.showActivationForm = false;
        this.agent.activate = true;
        this.loadOperations();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors de l\'activation de l\'agent:', err);
        isTokenExpiredPayload(err?.error || err);
        this.toastService.show(
          err?.error?.message || err?.message || "Erreur lors de l'activation de l'agent. Veuillez réessayer.",
          'error'
        );
        this.isSubmitting = false;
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

  closeDialog() {
    console.log('Fermer le dialogue');
    this.dialogRef?.close();
  }
}

