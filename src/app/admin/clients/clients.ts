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
import { ClientServices } from './client-services';
import { ClientDetail } from '../../components/client-detail/client-detail';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { ionSearchOutline } from '@ng-icons/ionicons';
import { heroMagnifyingGlass } from '@ng-icons/heroicons/outline';


@Component({
  selector: 'app-clients',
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
    NgIconComponent,
  ],
  providers: [
    provideIcons({heroMagnifyingGlass}),
  ],
  templateUrl: './clients.html',
  styleUrl: './clients.css',
})
export class Clients {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private clientService: ClientServices
  ) {}

  fields: any = clientsFields;
  clientContactFields: any = clientContactFields;

  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = 'Le dépôt a été effectué avec succès.';
  isLoading: boolean = false;
  columns: TableColumn[] = [
    // { key: 'id', label: 'ID', sortable: true },
    { key: 'racine', label: 'Racine compte', sortable: true},
    { key: 'fullname', label: 'Nom complet', sortable: true},
    { key: 'adress', label: 'Adresse', sortable: true},
    // { key: 'email', label: 'Email', sortable: true},
    { key: 'bith_date', label: 'Date de naissance', sortable: true, format: 'date' },
    { key: 'type_client', label: 'Type de client', sortable: true },
    { key: 'activate', label: 'Statut', sortable: true},
  ];

  filters: TableFilter[] = [
    // { key: 'type', type: 'text', label: 'Type' },
    // { key: 'recepteur', label: 'Récepteur', type: 'text' },
  ];

  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };

  actions: TableAction[] = [
    { id: 'voir', label: 'Voir', icon: 'voir' },
    { id: 'edit', label: 'Mise à jour', icon: 'edit' },
    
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
  clientData: any = null;
  alias: string = '';

  loadData() {
    this.isLoading = true;

      this.clientService.getClients({
      page: this.pagination.page - 1,
      size: this.pagination.pageSize,
      
    }).subscribe({
      next: (response) => {
        console.log('Clients récupérés avec succès:', response);
        this.data = response.data?.content || response.data?.data || response.data || [];
        this.pagination.total = response.data?.meta?.totalItems || response.data?.total || 0;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Erreur lors de la récupération des clients:', error);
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

  getAlias(event: any) {
    console.log('Event:', event);
    this.alias = event;
    console.log('Alias:', this.alias);

  }

  ngOnInit() {
    this.loadData();
  }

  checkAlias() {
    this.isLoading = true;
    this.clientService.getClientByAlias(this.alias).subscribe({
      next: (response) => {
        this.toastService.show('Client trouvé avec succès', 'success');
        this.clientData = response.data;
        this.step = 1;
        this.cdr.detectChanges();
        this.isLoading = false;
      },
      error: (error) => {
        this.toastService.show('Erreur lors de la vérification de l\'alias', 'error');
        console.error('Erreur lors de la vérification de l\'alias:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
    this.cdr.detectChanges();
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
        fields: (action === 'add' && this.step >= 2) ? this.clientContactFields : this.fields,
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

      this.clientData = data;

      
      this.step = this.step + 2;
      this.dialog.closeAll();
      this.cdr.detectChanges();
      this.openDialog('add', );

      return;
    }
    

    if(this.step === 3) {
      console.log('step', this.step);
      this.cdr.detectChanges();
 
      return;
    }


    if(this.selectedClient ){
      data.id = this.selectedClient.id;
      this.clientService.updateClient(data).subscribe({
        next: (response) => {
          console.log('client mis à jour avec succès:', response);
          this.toastService.show('client mis à jour avec succès', 'success');
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.loadData();
          this.cdr.detectChanges();
          this.dialog.closeAll();
          return;
          },
        error: (error) => {
          console.error('Erreur lors de la mise à jour du client:', error);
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
 
    
  let myData = {
   client: this.clientData,
    contacts: [data],
  }



    this.clientService.createClient(myData).subscribe({
      next: (response) => {
        console.log('client créé avec succès:', response);
        // Vous pouvez ajouter une notification de succès ici
        this.toastService.show('client créé avec succès', 'success');
        this.isLoading = false;
        this.isModalLoading = false;
        this.isModalError = false;
        this.isError = false;
        this.loadData();
        this.cdr.detectChanges();
        this.dialog.closeAll(); // Fermer le dialogue de formulaire
      },
      error: (error) => {
          console.error('Erreur lors de la création du client:', error);
          this.toastService.show(error.message || 'Erreur réseau', 'error');
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = true;
          this.isError = true;
          this.cdr.detectChanges();
        },
      });
  }

  openDetail() {
    
    this.dialog.open(ClientDetail, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        client: this.selectedClient,
      },
    });
    this.cdr.detectChanges();
 
  }

  activate_or_disable_client(data: any) {
    this.dialog.closeAll();
    this.cdr.detectChanges();
    this.isModalLoading = true;
    this.showConfirm = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();

    data.item_id = this.selectedClient.id;
    data.activate = data.activate ? false : true;
    this.clientService.activate_or_disable_client(data).subscribe({
      next: (response) => {
        console.log('client activé ou désactivé avec succès:', response);
        this.isModalLoading = false;
        this.isModalError = false;
        this.isError = false;
        this.loadData();
        this.cdr.detectChanges();
        this.dialog.closeAll();
      },
      error: (error) => {
        console.error('Erreur lors de la suppression du client:', error);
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

    await this.activate_or_disable_client(this.selectedClient);
  }

  handleCancel() {
    this.showConfirm = false;
  }
  onAction(e: any) {
    console.log('Action received:', e);
    if (e.action === 'voir') {
      /* voir */
      this.selectedClient = e.item;
      this.openDetail();
      this.cdr.detectChanges();
    }
    if (e.action === 'edit') {
      this.step = 3;
      this.selectedClient = e.item;
      this.openDialog('edit', e.item);
      this.cdr.detectChanges();
    }
    if (e.action === 'delete') {
      this.selectedClient = e.item;
      this.showConfirm = true;
    }
  }
}
