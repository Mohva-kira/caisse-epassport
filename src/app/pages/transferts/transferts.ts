import { Component } from '@angular/core';
import {
  Table,
  TableAction,
  TableColumn,
  TableFilter,
  TablePagination,
} from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { depotFields, depotFields2 } from '../../constants/fields';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';

import { ChangeDetectorRef } from '@angular/core';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { OperationServices } from '../../services/operation-services';
import { ClientService } from '../../services/client-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { CommonModule, DatePipe } from '@angular/common';
import { currentService, currentUser } from '../../constants/state';
import { Skeleton } from '../../components/skeleton/skeleton';
import { Error } from '../../components/error/error';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { AdminTable } from '../../components/admin-table/admin-table';
import { DepotServices } from '../depot/depot-services';



@Component({
  selector: 'app-transferts',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    DatePipe,
    Skeleton,
    CommonModule,
    Error,
    ModalSkeleton,
    AdminTable
  ],
  templateUrl: './transferts.html',
  styleUrl: './transferts.css'
})
export class Transferts {
 constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private operationService: OperationServices,
    private depotService: DepotServices,
    private clientService: ClientService,
    private ToastService: ToastService
  ) {}

  fields: any = depotFields;

  fields2: any = depotFields2;
  isError: boolean = false;
  errorMessage: string = '';
  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = 'Le dépôt a été effectué avec succès.';
  clientAccount: any = null;
  amount: number = 0;
  user: any = currentUser();
  authCode: number = 0;
  pageSize: number = 10;
  columns: TableColumn[] = [
    { key: 'reference', label: 'RefID', sortable: true },
    { key: 'createdAt', label: 'Date de création', sortable: true, format: 'date' },
    { key: 'credit_account.alias', label: 'Client', sortable: true },
    { key: 'amount', label: 'Montant', sortable: true, format: 'currency' },
    { key: 'status', label: 'Statut', sortable: true },
  ];

  filters: TableFilter[] = [
    { key: 'reference', type: 'text', label: 'Type' },
    { key: 'montant', type: 'text', label: 'Type' },
    { key: 'Date', label: 'Récepteur', type: 'date' },
  ];

  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };

  actions: TableAction[] = [
    { id: 'voir', label: 'Voir', icon: 'view' },
    // { id: 'suppr', label: 'Suppr', confirm: true, icon: 'delete' },
  ];

  // Données mock
  data = [];
    services :  any = currentService()

  isLoading: boolean = true;
  isModalLoading: boolean = false;
  isModalError: boolean = false;

  loadData() {
    this.isLoading = true;
    // Simule le chargement des données
    console.log('Loading data with pagination:', this.fetchedPagination);
    const myService = this.services?.find((s: any) => s.service.name === 'DEPOT');
    console.log('Current service:', myService);
    if(this.user?.role?.name === 'ADMIN'){
      this.depotService
        .get_operations_all({
          item_id: this.user?.id ,
          service_id: myService?.service?.id,
          account_number: null,
          page: 0,
          size: 20,
          start_date: null,
          end_date: null,
        })
        .subscribe({
          next: (res) => {
            console.log('Operations fetched for admin:', res);
            // Traitez les données reçues et mettez à jour this.data si nécessaire
            this.data = res?.data?.items || this.data;
            this.fetchedPagination.total = res?.data?.meta.totalItems || this.data.length;
            this.isLoading = false;
            this.isModalLoading = false;
            this.errorMessage = '';
            this.isError = false;
            setTimeout(() => {
              this.cdr.detectChanges();
              this.cdr.markForCheck();
            }, 0);
          },
          error: (err) => {
            console.error('Error fetching operations for admin:', err.message);
            this.isLoading = false;
            this.isError = true;
            this.errorMessage = 'Erreur lors du chargement des opérations. Veuillez réessayer.';
            setTimeout(() => {
              this.cdr.detectChanges();
              this.cdr.markForCheck();
            }, 0);
          },
        });

        return;
    }
    this.depotService
      .get_operations_by_agent({
        item_id: this.user?.agent?.id || 0,
        page: this.fetchedPagination.page,
        size: this.fetchedPagination.pageSize,
      })
      .subscribe({
        next: (res) => {
          console.log('Operations fetched:', res);
          // Traitez les données reçues et mettez à jour this.data si nécessaire
          this.data = res?.data?.items || this.data;
          this.fetchedPagination.total = res?.data?.meta.totalItems || this.data.length;
          this.isLoading = false;
          this.isModalLoading = false;
          this.errorMessage = '';
          this.isError = false;
          setTimeout(() => {
            this.cdr.detectChanges();
            this.cdr.markForCheck();
          }, 0);
        },
        error: (err) => {
          console.error('Error fetching operations:', err.message);
          this.isLoading = false;
          this.isError = true;
          this.errorMessage = 'Erreur lors du chargement des opérations. Veuillez réessayer.';
          setTimeout(() => {
            this.cdr.detectChanges();
            this.cdr.markForCheck();
          }, 0);
        },
      });
  }

  refreshTable() {
    // Logique pour rafraîchir la table si nécessaire
  }

  ngOnInit() {
    console.log('Current user:', this.user);
    this.loadData();
  }

  checkAlias(alias: string) {
    console.log('Checking alias:', alias);
  }

  openDialog(action: 'add' | 'edit', data?: any) {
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
        distributeurs: data,
        clientAccount: this.clientAccount,
        action,
        type: 'frais',
        step: this.step,
        fields: this.step < 2 ? this.fields : this.fields2,
        onNextCall: this.formNext.bind(this), // Passez la fonction ici
        onFunctionCall: console.log('Fonction call', this), // Passez la fonction ici
        confirmCall: this.validerCode.bind(this),
        checkAliasCall: this.checkAlias.bind(this),
        onPreviousCall: () => {
          this.step = Math.max(this.step - 1, 0);
          this.cdr.detectChanges();
        },
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        if (action === 'add') {
          this.loadData();
        }
        this.refreshTable();
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      }
    });
  }

  addNew() {
    this.openDialog('add');
  }

  next() {
    console.log('Next page');

    if (
      this.fetchedPagination.page * this.fetchedPagination.pageSize <
      this.fetchedPagination.total
    ) {
      this.fetchedPagination.page++;
      this.loadData();
    }
  }

  prev() {
    if (this.pagination.page > 1) {
      this.pagination.page--;
      this.loadData();
    }
  }

  // Méthode pour gérer le changement de page depuis le composant table
  onPageChange(event: { page: number; pageSize: number }): void {
    // Mettre à jour la pagination (API utilise page basée sur 0)
    this.fetchedPagination.page = event.page - 1;
    this.fetchedPagination.pageSize = event.pageSize;

    // Synchroniser avec la pagination principale (UI utilise page basée sur 1)
    this.pagination.page = event.page;
    this.pagination.pageSize = event.pageSize;

    // Déclencher le nouveau fetch
    this.loadData();
  }

  formNext(data: any) {
    this.step++;

    if (data.amount) {
      this.amount = data.amount;
    }

    if (this.step === 1) {
      if (!data?.alias) {
        console.error('Alias is missing in the data:', data);
        this.ToastService.show('Veuillez fournir un alias valide.', 'error');
        return;
      }
      this.clientService.get_accounts_by_alias(data?.alias).subscribe({
        next: (res) => {
          this.clientAccount = res?.data || null;

          if (this.clientAccount) this.step++;

          this.dialog.closeAll();
          this.isModalLoading = false;
          this.isLoading = false;

          this.openDialog('add', this.data);
          this.cdr.detectChanges();

          this.cdr.markForCheck();
        },
        error: (err) => {
          this.step--;
          this.isModalLoading = false;
          this.isLoading = false;
          this.dialog.closeAll();
          this.cdr.markForCheck();
          this.cdr.detectChanges();
          this.ToastService.show(
            "Erreur lors de la récupération des informations du compte. Veuillez vérifier l'alias et réessayer.",
            'error'
          );
        },
      });
    }

    if (this.step === 2 && this.clientAccount) {
      this.dialog.closeAll();
      this.openDialog('add', this.data);
      this.step++;
      this.isModalLoading = false;
      this.cdr.detectChanges(); // Forcer la détection des changements
    }

    if (this.step === 4) {
      this.dialog.closeAll();
      this.showModal = true;
      this.isModalLoading = false;
      this.cdr.detectChanges(); // Forcer la détection des changements
    }

    if (this.step === 5) {
      this.dialog.closeAll();
      this.showAuthModal = true;
      this.step++;
      this.isModalLoading = false;
      this.cdr.detectChanges(); // Forcer la détection des changements
    }

    // Déclencher manuellement la détection de changements
    this.cdr.detectChanges();
  }

  validerCode(e: any) {
    console.log('Code entré:', e);
    this.authCode = e;
    this.showAuthModal = false;
    this.step = 0;

    this.isModalLoading = true;
    const data = {
      operation: {
        debit_account_number: this.user?.agent?.account?.account_number || 'string',
        credit_account_number: this.clientAccount?.account_number || 'string',
        amount: +this.amount,
        currency: 'XOF',
        description: 'Dépôt via agence',
        service_id: 1,
        username: this.user?.username || 'string',
        password: e,
      },
      remettant: {
        firstname: 'string',
        lastname: 'string',
        phone_number: 'string',
      },
    };

    this.depotService.make_depot(data).subscribe({
      next: (res) => {
        console.log('Dépôt réussi:', res);

        this.ToastService.show('Dépôt effectué avec succès !', 'success');
        this.showSuccessModal = true;
        this.isModalLoading = false;
        this.isModalError = false;
        this.step = 0;
        this.loadData();
        this.cdr.detectChanges();
        // Afficher le modal de succès
      },
      error: (err) => {
        console.error('Erreur lors du dépôt:', err.message);
        // Vous pouvez afficher un message d'erreur ici
      },
    });
  }

  confirmerDepot() {
    // Utiliser setTimeout pour éviter l'erreur

    setTimeout(() => {
      this.showModal = false;

      this.formNext({});

      this.cdr.detectChanges();
    }, 0);

    // Logique pour confirmer le dépôt
  }

  handleRetry() {
    this.showAuthModal = false;
    this.isLoading = true;
    this.isModalError = false;
    this.step = 0;
    this.loadData();
  }

  handleClose() {
    this.showAuthModal = false;
    this.step = 0;
    this.loadData();
  }

  onAction(e: { actionId: string; row: any }) {
    if (e.actionId === 'suppr') {
      /* supprimer */
    }
  }

  onActionAdmin(e: {actionId: string; row: any}){

  }
}
