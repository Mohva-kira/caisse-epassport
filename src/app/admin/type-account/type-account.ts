import { TypeAccountService } from './type-account-service';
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
import {
  depotFields,
  depotFields2,
  clientsFields,
  feesFields,
  feesServicesFields,
  servicesFields,
  userFields,
  clientContactFields,
  typeAccountFields,
} from '../../constants/fields';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';

import { ChangeDetectorRef } from '@angular/core';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { SuccessModal } from '../../components/success-modal/success-modal';
// import { AgentsService } from './agents-service';
import { Error } from '../../components/error/error';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { Skeleton } from '../../components/skeleton/skeleton';
import { CommonModule } from '@angular/common';
import { Toast, ToastService } from '../../components/toast-component/toats-service';

import { ServicesService } from '../../services/services-service';

import { AdminTable } from '../../components/admin-table/admin-table';
import { Confirm } from '../../components/confirm/confirm';



@Component({
  selector: 'app-type-account',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error,
    ModalSkeleton,
    Skeleton,
    CommonModule,
    Error,
    ModalSkeleton,
    AdminTable,
    Confirm,
  ],
  templateUrl: './type-account.html',
  styleUrl: './type-account.css',
})
export class TypeAccount {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private typeAccountService: TypeAccountService
  ) {}

  fields: any = typeAccountFields;
  clientContactFields: any = clientContactFields;

  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = 'Le dépôt a été effectué avec succès.';
  isLoading: boolean = false;
  columns: TableColumn[] = [
    // { key: 'id', label: 'ID', sortable: true },
    { key: 'type_account.name', label: 'Nom', sortable: true},
    { key: 'type_account.description', label: 'Description', sortable: true},
    { key: 'type_account.createdAt', label: 'Date', sortable: true, format: 'date' },
    { key: 'type_account.activate', label: 'Statut', sortable: true},
  ];

  filters: TableFilter[] = [
    // { key: 'type', type: 'text', label: 'Type' },
    // { key: 'recepteur', label: 'Récepteur', type: 'text' },
  ];

  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };

  actions: TableAction[] = [
    { id: 'edit', label: 'Mise à jour', icon: 'edit' },
    // { id: 'view', label: 'Voir', icon: 'view' },
    { id: 'delete', label: 'Suppr', confirm: true, icon: 'delete' },
  ];

  pageSize = 10;

  // Données mock
  data = [];

  isModalLoading: boolean = false;
  isModalError: boolean = false;
  isError: boolean = false;
  errorMessage: string = '';
  selectedClient: any = null;
  selectedService: any = null;
  showConfirm: boolean = false;
  accountData: any = null;

  loadData() {
    this.isLoading = true;

      this.typeAccountService.getAccounts().subscribe({
      next: (response) => {
        console.log('Types de comptes récupérés avec succès:', response);
        this.data = response.data || [];
        this.pagination.total = response.data?.length || 0;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Erreur lors de la récupération des types de comptes:', error);
          this.isLoading = false;
          this.isError = true;
          this.cdr.detectChanges();
        },
    });
  }

  onPageChange(event: { page: number; pageSize: number }): void {
    console.log('Page change event received:', event);

    // Mettre à jour la pagination (API utilise page basée sur 0)
    this.fetchedPagination.page = event.page - 1;
    this.fetchedPagination.pageSize = event.pageSize;

    // Synchroniser avec la pagination principale (UI utilise page basée sur 1)
    this.pagination.page = event.page;
    this.pagination.pageSize = event.pageSize;

    console.log('Current pagination:', this.pagination);
    console.log('Event pagination:', event);

    console.log('Updated pagination:', this.fetchedPagination);
    // Déclencher le nouveau fetch
    this.loadData();
  }

  refreshTable() {
    // Logique pour rafraîchir la table si nécessaire
  }

  ngOnInit() {
    this.loadData();
  }

  checkAlias(alias: string) {
    console.log('Checking alias:', alias);
  }

  openDialog(action: 'add' | 'edit', data?: any) {
    console.log('Open dialog', action, data);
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
        action,
        type: 'frais',
        step: this.step,
        fields:  this.fields,
        onNextCall: this.formNext.bind(this), // Passez la fonction ici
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
      }
    });
  }

  addNew() {
    
    this.openDialog('add');
  }

  next() {
    if (this.pagination.page * this.pagination.pageSize < this.pagination.total) {
      this.pagination.page++;
      this.loadData();
    }
  }

  prev() {
    if (this.pagination.page > 1) {
      this.pagination.page--;
      this.loadData();
    }
  }

  formNext(data: any) {
    console.log('Next step', this.step);
    this.step++;

    if (this.step === 1) {
      console.log('step', this.step);
      this.dialog.closeAll();
      this.isModalLoading = true;
      this.cdr.detectChanges();
      
      
      

     


      
    if(this.accountData ){
      data.id = this.accountData.id;
      this.typeAccountService.updateAccount(data).subscribe({
        next: (response) => {
          console.log('type de compte mis à jour avec succès:', response);
          this.toastService.show('type de compte mis à jour avec succès', 'success');
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.step = 0;
          this.loadData();
          this.cdr.detectChanges();
          this.dialog.closeAll();
          return;
          },
        error: (error) => {
          console.error('Erreur lors de la mise à jour du type de compte:', error);
          this.toastService.show(error.message || 'Erreur réseau', 'error');
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = true;
          this.isError = true;
          

          this.cdr.detectChanges();
          this.dialog.closeAll();
          return;
        },
      });

      return;
    }


      this.typeAccountService.createAccount(data).subscribe({
        next: (response) => {
          console.log('type de compte créé avec succès:', response);
          // Vous pouvez ajouter une notification de succès ici
          this.toastService.show('type de compte créé avec succès', 'success');
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.step = 0;
          this.loadData();
          this.cdr.detectChanges();
          this.dialog.closeAll(); // Fermer le dialogue de formulaire
        },
        error: (error) => {
            console.error('Erreur lors de la création du type de compte:', error);
            this.toastService.show(error.message || 'Erreur réseau', 'error');
            this.isLoading = false;
            this.isModalLoading = false;
            this.isModalError = true;
            this.isError = true;
            this.cdr.detectChanges();
          },
        });
      return;
    }
    



 
    





  }

  activate_or_disable_account(data: any) {
    this.dialog.closeAll();
    this.cdr.detectChanges();
    this.isModalLoading = true;
    this.showConfirm = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();

    data.item_id = this.accountData.id;
    data.activate = data.activate ? false : true;
    this.typeAccountService.updateAccount(data).subscribe({
      next: (response) => {
        console.log('type de compte activé ou désactivé avec succès:', response);
        this.isModalLoading = false;
        this.isModalError = false;
        this.isError = false;
        this.loadData();
        this.cdr.detectChanges();
        this.dialog.closeAll();
      },
      error: (error) => {
        console.error('Erreur lors de la suppression du type de compte:', error);
        this.isModalLoading = false;
        this.isModalError = true;
        this.isError = true;
        this.cdr.detectChanges();
      },
    });
  }

  handleRetry() {
    this.showAuthModal = false;
    this.isLoading = true;
    this.isModalError = false;
    this.isError = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.step = 0;
    this.loadData();
  }

  handleClose() {
    this.step = 0;

    this.showAuthModal = false;
    this.showModal = false;
    this.showSuccessModal = false;
    this.isError = false;
    this.loadData();
  }

  async handleDelete() {
    // Votre logique de suppression

    await this.activate_or_disable_account(this.accountData);
  }

  handleCancel() {
    this.showConfirm = false;
  }
  onAction(e: { actionId: string; row: any }) {
    console.log('Action received:', e);
    if (e.actionId === 'view') {
      /* voir */
    }
    if (e.actionId === 'edit') {
      this.step = 3;
      this.accountData = e.row;
      this.openDialog('edit', e.row);
      this.cdr.detectChanges();
    }
    if (e.actionId === 'delete') {
      this.accountData = e.row;
      this.showConfirm = true;
    }
  }
}
