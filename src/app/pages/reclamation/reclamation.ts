import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { ChangeDetectorRef } from '@angular/core';
import { Error } from '../../components/error/error';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { Skeleton } from '../../components/skeleton/skeleton';
import { CommonModule } from '@angular/common';
import { Toast, ToastService } from '../../components/toast-component/toats-service';
import { AdminTable } from '../../components/admin-table/admin-table';
import { Confirm } from '../../components/confirm/confirm';
import { ReclamationsServices } from './reclamations-services';


@Component({
  selector: 'app-reclamation',
  imports: [
    Table,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable, Confirm
  ],
  templateUrl: './reclamation.html',
  styleUrl: './reclamation.css'
})
export class Reclamation {
  constructor(private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private reclamationsService: ReclamationsServices
  ) {}

  isLoading: boolean = false;
  selectedReclamation: any = null;
  columns: TableColumn[] = [
    { key: 'reference', label: 'Référence', sortable: true },
    { key: 'createdAt', label: 'Date de création', sortable: true, format: 'date' },
    { key: 'description', label: 'Description', sortable: true },
    { key: 'channel', label: 'Canal', sortable: true },
    { key: 'activate', label: 'Statut', sortable: true}
  ];
  
  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };
  
  actions: TableAction[] = [
    // { id: 'view', label: 'Voir', icon: 'view' },
    // { id: 'edit', label: 'Mise à jour', icon: 'edit' },
    { id: 'delete', label: 'Suppr', confirm: true, icon: 'delete' }
  ];

  pageSize = 10

  // Données
  data = [];

  
  isModalLoading: boolean = false;
  isModalError: boolean = false;
  isError: boolean = false;
  errorMessage: string = "";
  showConfirm: boolean = false;

  loadData() {  
    this.isLoading = true;
    this.reclamationsService.getReclamations({
      page: this.fetchedPagination.page,
      size: this.fetchedPagination.pageSize,
    }).subscribe({
      next: (response) => {
        console.log('Réclamations récupérées avec succès:', response);
        this.data = response.data?.items || [];
        this.pagination.total = response.data?.meta?.totalItems || 0;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des réclamations:', error);
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = error.message || 'Une erreur est survenue';
        this.cdr.detectChanges();
      },
    });
  }

  onPageChange(event: { page: number, pageSize: number }): void {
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
        action,
        fields: [], // Vous pouvez ajouter des champs de réclamation ici si nécessaire
        onNextCall: this.formNext.bind(this), // Passez la fonction ici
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

  formNext(data: any) {
    console.log('Form next', data);
    this.isModalLoading = true;
    this.dialog.closeAll()
    this.cdr.detectChanges();
    

    if(this.selectedReclamation) {
      data.id = this.selectedReclamation.id;
    }

    const serviceCall = this.selectedReclamation 
      ? this.reclamationsService.updateReclamation(data)
      : this.reclamationsService.createReclamation(data);

    serviceCall.subscribe({
      next: (response) => {
        console.log('Réclamation créée/mise à jour avec succès:', response);
        this.toastService.show('Réclamation ' + (this.selectedReclamation ? 'mise à jour' : 'créée') + ' avec succès', 'success')
        this.isLoading = false
        this.isModalLoading = false
        this.isModalError = false
        this.isError = false
        this.loadData()
        this.cdr.detectChanges();
        this.dialog.closeAll(); // Fermer le dialogue de formulaire
        this.selectedReclamation = null;
      },
      error: (error) => {
        console.error('Erreur lors de la création/mise à jour de la réclamation:', error);
        this.toastService.show(error.message, 'error')
        this.isLoading = false
        
        this.isModalLoading = false
        this.isModalError = true
        this.isError = true
        this.cdr.detectChanges();
      }
    });
       
    // Déclencher manuellement la détection de changements
    this.cdr.detectChanges();
  }

  async handleDelete() {
    // Pour l'instant, on ne fait rien car il n'y a pas d'endpoint delete
    // Vous pouvez implémenter la logique de suppression si nécessaire
    this.showConfirm = false;
    this.toastService.show('Fonctionnalité de suppression non disponible', 'error');
  }
  
  handleCancel() {
    this.showConfirm = false;
  }

  onAction(e: { actionId: string; row: any }) {
    console.log('Action received:', e);
    if(e.actionId === 'view') { 
      // Afficher les détails de la réclamation
      this.selectedReclamation = e.row;
      // Vous pouvez ouvrir un modal de visualisation ici
      this.toastService.show('Visualisation de la réclamation: ' + e.row.refId, 'info');
    }
    if(e.actionId === 'edit') { 
      this.selectedReclamation = e.row; 
      this.openDialog('edit', e.row) 
    }
    if (e.actionId === 'delete') { 
      this.selectedReclamation = e.row; 
      this.showConfirm = true;
    }
  }

}
