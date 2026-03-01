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
  feesFields,
  feesServicesFields,
  servicesFields,
  userFields,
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
import { FeesServices } from './fees-services';

@Component({
  selector: 'app-fees',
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
  templateUrl: './fees.html',
  styleUrl: './fees.css',
})
export class Fees {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private feesService: FeesServices,
    private servicesService: ServicesService
  ) {}

  fields: any = feesFields;
  servicesFields: any = feesServicesFields;

  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = 'Le dépôt a été effectué avec succès.';
  isLoading: boolean = false;
  columns: TableColumn[] = [
    // { key: 'id', label: 'ID', sortable: true },
    { key: 'service.name', label: 'Service', sortable: true},
    { key: 'amount', label: 'Montant', sortable: true, format: 'currency' },   
    { key: 'fee_type', label: 'Type', sortable: true },
    { key: 'percentage', label: 'Pourcentage', sortable: true },
    { key: 'min_amount', label: 'Montant minimum', sortable: true, format: 'currency' },
    { key: 'max_amount', label: 'Montant maximum', sortable: true, format: 'currency' },
    { key: 'createdAt', label: 'Date', sortable: true, format: 'date' },
    { key: 'activate', label: 'Statut', sortable: true },
  ];

  filters: TableFilter[] = [
    { key: 'type', type: 'text', label: 'Type' },
    { key: 'recepteur', label: 'Récepteur', type: 'text' },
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
  selectedFee: any = null;
  selectedService: any = null;
  showConfirm: boolean = false;
  services: any = [];
  loadData() {
    this.isLoading = true;

    this.loadServices();
    this.feesService.getFees().subscribe({
      next: (response) => {
        console.log('Agents récupérés avec succès:', response);
        // Mettre à jour les données de la table avec la réponse de l'API
        this.data = response.data || []; // Assurez-vous que la réponse contient une propriété 'agents'
        this.pagination.total = response.data?.length; // Mettre à jour le total pour la pagination
        this.isLoading = false;
        this.isError = false;
 
    
       
        this.cdr.detectChanges(); // Déclencher la détection de changements


      },
      error: (error) => {
        console.error('Erreur lors de la récupération des agents:', error);
        this.isLoading = false;
        this.isError = true;
        // Gérer l'erreur, par exemple en affichant un message à l'utilisateur
      },
    });
    // Simule le chargement des données
    this.pagination.total = this.data.length;
  }

  loadServices() {
    this.isLoading = true;
    this.servicesService.get_services_backoffice_all().subscribe({
      next: (response) => {
        console.log('Services récupérés avec succès:', response);
        this.services = response.data || [];
        const serviceField = this.fields.find((f: any) => f.field_id === 'service_id');
        if (serviceField) {
          serviceField.options = response.data.map((service: any) => ({
            value: service.id,
            label: service.name
          }));
          this.cdr.detectChanges();
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des services:', error);
        this.isLoading = false;
        this.isError = true;
        // Gérer l'erreur, par exemple en affichant un message à l'utilisateur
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


    this.isModalLoading = true;
    this.dialog.closeAll();
    this.cdr.detectChanges();

    let myData = {};

      if (this.selectedFee) {
        data.id = this.selectedFee.id;
        myData = data

        this.feesService.updateFee(myData).subscribe({
          next: (response) => {
            console.log('frais mis à jour avec succès:', response);
            this.toastService.show('frais mis à jour avec succès', 'error');
            this.loadData();
            this.isModalLoading = false;
            this.isModalError = true;
            this.cdr.detectChanges();
            this.dialog.closeAll();
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour du frais:', error);
            this.toastService.show(error.message, 'error');
            this.isLoading = false;
            this.isModalLoading = false;
            this.isModalError = true;
            this.isError = true;
            this.cdr.detectChanges();
          },
        });
        return;
    }else{
      myData = {
        service_id: data?.service_id,
        fees: [
          {
            name: data?.name,
            amount: +data?.amount,
            percentage: +data?.percentage,
            fee_type: data?.fee_type,
            min_amount: +data?.min_amount,
            max_amount: +data?.max_amount,
          },
        ],
      };
    }


    this.feesService.createFee(myData).subscribe({
      next: (response) => {
        console.log('frais créé avec succès:', response);
        // Vous pouvez ajouter une notification de succès ici
        this.toastService.show('frais créé avec succès', 'success');
        this.isLoading = false;
        this.isModalLoading = false;
        this.isModalError = false;
        this.isError = false;
        this.loadData();
        this.cdr.detectChanges();
        this.dialog.closeAll(); // Fermer le dialogue de formulaire
      },
      error: (error) => {
        console.error('Erreur lors de la création du frais:', 'error');
        this.toastService.show(error.message, 'error');
        this.isLoading = false;

        this.isModalLoading = false;
        this.isModalError = true;
        this.isError = true;
        this.cdr.detectChanges();

        // Vous pouvez ajouter une notification d'erreur ici
      },
    });

    // Déclencher manuellement la détection de changements
    this.cdr.detectChanges();
  }

  activate_or_disable_fee(data: any) {
    this.dialog.closeAll();
    this.cdr.detectChanges();
    this.isModalLoading = true;
    this.showConfirm = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();

    data.item_id = this.selectedFee.id;
    data.activate = data.activate ? false : true;
    this.feesService.activate_or_disable_fee(data).subscribe({
      next: (response) => {
        console.log('frais activé ou désactivé avec succès:', response);
        this.isModalLoading = false;
        this.isModalError = false;
        this.isError = false;
        this.loadData();
        this.cdr.detectChanges();
        this.dialog.closeAll();
      },
      error: (error) => {
        console.error('Erreur lors de la suppression du frais:', error);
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
    this.cdr.detectChanges();
    this.loadData();
  }

  handleClose() {
    this.step = 0;
    this.isModalLoading = false;
    this.isModalError = false;
    this.showAuthModal = false;
    this.showModal = false;
    this.showSuccessModal = false;
    this.isError = false;
    this.isModalLoading = false;
    
    this.cdr.detectChanges();
    this.loadData();
  }

  async handleDelete() {
    // Votre logique de suppression

    await this.activate_or_disable_fee(this.selectedFee);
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
      this.step = 1;
      this.selectedFee = e.row;
      this.openDialog('edit', e.row);
      this.cdr.detectChanges();
    }
    if (e.actionId === 'delete') {
      this.selectedFee = e.row;
      this.showConfirm = true;
    }
  }
}
