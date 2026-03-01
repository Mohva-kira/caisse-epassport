import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { quartierFields } from '../../constants/fields';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';
import { ChangeDetectorRef } from '@angular/core';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { Error } from '../../components/error/error';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { Skeleton } from '../../components/skeleton/skeleton';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../components/toast-component/toats-service';
import { AdminTable } from '../../components/admin-table/admin-table';
import { Confirm } from '../../components/confirm/confirm';
import { AgenceService } from '../../admin/reseaux/agence-service';

@Component({
  selector: 'app-quartiers',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable, Confirm
  ],
  templateUrl: './quartiers.html',
  styleUrl: './quartiers.css',
})
export class Quartiers {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private agenceService: AgenceService
  ) {}

  fields: any = quartierFields;
  communesList: any[] = [];

  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = "Le quartier a été créé avec succès.";
  isLoading: boolean = false;
  columns: TableColumn[] = [
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'commune.name', label: 'Commune', sortable: true },
    // { key: 'commune.ville.name', label: 'Ville', sortable: true },
    // { key: 'commune.ville.pays.name', label: 'Pays', sortable: true },
  ];

  filters: TableFilter[] = [
    { key: 'name', type: 'text', label: 'Nom' },
  ];

  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };

  actions: TableAction[] = [
    { id: 'edit', label: 'Mise à jour', icon: 'edit' },
    { id: 'delete', label: 'Suppr', confirm: true, icon: 'delete' }
  ];

  pageSize = 10;

  data = [];

  isModalLoading: boolean = false;
  isModalError: boolean = false;
  isError: boolean = false;
  errorMessage: string = "";
  showConfirm: boolean = false;
  selectedQuartier: any = null;

  loadData() {  
    this.isLoading = true;
    this.isError = false;
    this.agenceService.get_quartiers().subscribe({
      next: (response) => {
        console.log('Quartiers récupérés avec succès:', response);
        this.data = response.data || [];
        this.pagination.total = this.data.length;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des quartiers:', error);
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = error.message || "Erreur lors de la récupération des quartiers";
        this.cdr.detectChanges();
      }
    });  
  }

  loadCommunes() {
    this.agenceService.get_communes().subscribe({
      next: (response) => {
        console.log('Communes récupérées avec succès:', response);
        this.communesList = response.data || [];
        // Mettre à jour les options du champ commune_id
        const communeField = this.fields.find((f: any) => f.field_id === 'commune_id');
        if (communeField) {
          communeField.options = this.communesList.map((commune: any) => ({
            value: commune.id,
            label: commune.name
          }));
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des communes:', error);
      }
    });
  }

  ngOnInit(): void {
    this.loadCommunes();
    this.loadData();
  }

  addNew(): void {
    this.loadCommunes(); // Recharger les communes avant d'ouvrir le dialog
    this.openDialog('add');
  }

  openDialog(action: 'add' | 'edit', data?: any) {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    
    // Préparer les données pour l'édition
    let formData = data;
    if (data && action === 'edit') {
      formData = { ...data };
      if (data.commune_id) {
        formData.commune_id = data.commune_id;
      } else if (data.commune && data.commune.id) {
        formData.commune_id = data.commune.id;
      }
    }

    const dialogRef = this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: formData,
        action,
        type: 'quartier',
        step: undefined,
        fields: this.fields,
        onNextCall: this.formNext.bind(this),
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        if (action === 'add') {
          this.loadData();
        } 
      }
    });
  }

  formNext(data: any) {
    console.log('Form data received:', data);

    if (this.selectedQuartier) {
      data.id = this.selectedQuartier.id;
      this.agenceService.create_quartier(data).subscribe({
        next: (response) => {
          console.log('Quartier mis à jour avec succès:', response);
          this.toastService.show('Quartier mis à jour avec succès', 'success');
          this.loadData();
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.selectedQuartier = null;
          this.cdr.detectChanges();
          this.dialog.closeAll();
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour du quartier:', error);
          this.toastService.show(error.message || 'Erreur lors de la mise à jour', 'error');
        }
      });
    } else {
      this.agenceService.create_quartier(data).subscribe({
        next: (response) => {
          console.log('Quartier créé avec succès:', response);
          this.toastService.show('Quartier créé avec succès', 'success');
          this.loadData();
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.cdr.detectChanges();
          this.dialog.closeAll();
        },
        error: (error) => {
          console.error('Erreur lors de la création du quartier:', error);
          this.toastService.show(error.message || 'Erreur lors de la création', 'error');
        }
      });
    }

    this.cdr.detectChanges();
  }

  handleDelete(): void {
    if (this.selectedQuartier) {
      this.isModalLoading = true;
      this.agenceService.delete_quartier(this.selectedQuartier.id).subscribe({
        next: (response) => {
          console.log('Quartier supprimé avec succès:', response);
          this.toastService.show('Quartier supprimé avec succès', 'success');
          this.loadData();
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedQuartier = null;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Erreur lors de la suppression du quartier:', error);
          this.toastService.show(error.message || 'Erreur lors de la suppression', 'error');
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedQuartier = null;
          this.cdr.detectChanges();
        }
      });
    }
  }

  handleCancel(): void {
    this.showConfirm = false;
    this.selectedQuartier = null;
    this.cdr.detectChanges();
  }

  handleRetry(): void {
    this.showConfirm = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.isError = false;
    this.selectedQuartier = null;
    this.cdr.detectChanges();
  }

  onAction(event: { actionId: string; row: any }): void {
    console.log('Action', event);
    if (event.actionId === 'edit') {
      this.selectedQuartier = event.row;
      this.loadCommunes(); // Recharger les communes avant d'ouvrir le dialog
      this.openDialog('edit', event.row);
    } else if (event.actionId === 'delete') {
      this.showConfirm = true;
      this.selectedQuartier = event.row;
    }
  }
}



