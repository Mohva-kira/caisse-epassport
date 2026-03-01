import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { communeFields } from '../../constants/fields';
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
  selector: 'app-communes',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable, Confirm
  ],
  templateUrl: './communes.html',
  styleUrl: './communes.css',
})
export class Communes {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private agenceService: AgenceService
  ) {}

  fields: any = communeFields;
  villesList: any[] = [];

  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = "La commune a été créée avec succès.";
  isLoading: boolean = false;
  columns: TableColumn[] = [
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'town.name', label: 'Ville', sortable: true },
    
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
  selectedCommune: any = null;

  loadData() {  
    this.isLoading = true;
    this.isError = false;
    this.agenceService.get_communes().subscribe({
      next: (response) => {
        console.log('Communes récupérées avec succès:', response);
        this.data = response.data || [];
        this.pagination.total = this.data.length;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des communes:', error);
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = error.message || "Erreur lors de la récupération des communes";
        this.cdr.detectChanges();
      }
    });  
  }

  loadVilles() {
    this.agenceService.get_towns().subscribe({
      next: (response) => {
        console.log('Villes récupérées avec succès:', response);
        this.villesList = response.data || [];
        // Mettre à jour les options du champ ville_id
        const villeField = this.fields.find((f: any) => f.field_id === 'town_id');
        if (villeField) {
          villeField.options = this.villesList.map((ville: any) => ({
            value: ville.id,
            label: ville.name
          }));
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des villes:', error);
      }
    });
  }

  ngOnInit(): void {
    this.loadVilles();
    this.loadData();
  }

  addNew(): void {
    this.loadVilles(); // Recharger les villes avant d'ouvrir le dialog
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
      if (data.town_id) {
        formData.town_id = data.town_id;
      } else if (data.town && data.town.id) {
        formData.town_id = data.town.id;
      }
    }

    const dialogRef = this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: formData,
        action,
        type: 'commune',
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

    if (this.selectedCommune) {
      data.id = this.selectedCommune.id;
      this.agenceService.create_communes(data).subscribe({
        next: (response) => {
          console.log('Commune mise à jour avec succès:', response);
          this.toastService.show('Commune mise à jour avec succès', 'success');
          this.loadData();
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.selectedCommune = null;
          this.cdr.detectChanges();
          this.dialog.closeAll();
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour de la commune:', error);
          this.toastService.show(error.message || 'Erreur lors de la mise à jour', 'error');
        }
      });
    } else {
      this.agenceService.create_communes(data).subscribe({
        next: (response) => {
          console.log('Commune créée avec succès:', response);
          this.toastService.show('Commune créée avec succès', 'success');
          this.loadData();
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.cdr.detectChanges();
          this.dialog.closeAll();
        },
        error: (error) => {
          console.error('Erreur lors de la création de la commune:', error);
          this.toastService.show(error.message || 'Erreur lors de la création', 'error');
        }
      });
    }

    this.cdr.detectChanges();
  }

  handleDelete(): void {
    if (this.selectedCommune) {
      this.isModalLoading = true;
      this.agenceService.delete_commune(this.selectedCommune.id).subscribe({
        next: (response) => {
          console.log('Commune supprimée avec succès:', response);
          this.toastService.show('Commune supprimée avec succès', 'success');
          this.loadData();
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedCommune = null;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Erreur lors de la suppression de la commune:', error);
          this.toastService.show(error.message || 'Erreur lors de la suppression', 'error');
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedCommune = null;
          this.cdr.detectChanges();
        }
      });
    }
  }

  handleCancel(): void {
    this.showConfirm = false;
    this.selectedCommune = null;
    this.cdr.detectChanges();
  }

  handleRetry(): void {
    this.showConfirm = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.isError = false;
    this.selectedCommune = null;
    this.cdr.detectChanges();
  }

  onAction(event: { actionId: string; row: any }): void {
    console.log('Action', event);
    if (event.actionId === 'edit') {
      this.selectedCommune = event.row;
      this.loadVilles(); // Recharger les villes avant d'ouvrir le dialog
      this.openDialog('edit', event.row);
    } else if (event.actionId === 'delete') {
      this.showConfirm = true;
      this.selectedCommune = event.row;
    }
  }
}


