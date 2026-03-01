import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { villeFields } from '../../constants/fields';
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
  selector: 'app-villes',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable, Confirm
  ],
  templateUrl: './villes.html',
  styleUrl: './villes.css',
})
export class Villes {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private agenceService: AgenceService
  ) {}

  fields: any = villeFields;
  paysList: any[] = [];

  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = "La ville a été créée avec succès.";
  isLoading: boolean = false;
  columns: TableColumn[] = [
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'country.name', label: 'Pays', sortable: true },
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
  selectedVille: any = null;

  loadData() {  
    this.isLoading = true;
    this.isError = false;
    this.agenceService.get_towns().subscribe({
      next: (response) => {
        console.log('Villes récupérées avec succès:', response);
        this.data = response.data || [];
        this.pagination.total = this.data.length;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des villes:', error);
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = error.message || "Erreur lors de la récupération des villes";
        this.cdr.detectChanges();
      }
    });  
  }

  loadPays() {
    this.agenceService.get_countries().subscribe({
      next: (response) => {
        console.log('Pays récupérés avec succès:', response);
        this.paysList = response.data || [];
        // Mettre à jour les options du champ pays_id
        const paysField = this.fields.find((f: any) => f.field_id === 'country_id');
        if (paysField) {
          paysField.options = this.paysList.map((pays: any) => ({
            value: pays.id,
            label: pays.name
          }));
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des pays:', error);
      }
    });
  }

  ngOnInit(): void {
    this.loadPays();
    this.loadData();
  }

  addNew(): void {
    this.loadPays(); // Recharger les pays avant d'ouvrir le dialog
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
      if (data.country_id) {
        formData.country_id = data.country_id;
      } else if (data.country && data.country.id) {
        formData.country_id = data.country.id;
      }
    }

    const dialogRef = this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: formData,
        action,
        type: 'ville',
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

    if (this.selectedVille) {
      data.id = this.selectedVille.id;
      this.agenceService.create_town(data).subscribe({
        next: (response) => {
          console.log('Ville mise à jour avec succès:', response);
          this.toastService.show('Ville mise à jour avec succès', 'success');
          this.loadData();
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.selectedVille = null;
          this.cdr.detectChanges();
          this.dialog.closeAll();
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour de la ville:', error);
          this.toastService.show(error.message || 'Erreur lors de la mise à jour', 'error');
        }
      });
    } else {
      this.agenceService.create_town(data).subscribe({
        next: (response) => {
          console.log('Ville créée avec succès:', response);
          this.toastService.show('Ville créée avec succès', 'success');
          this.loadData();
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.cdr.detectChanges();
          this.dialog.closeAll();
        },
        error: (error) => {
          console.error('Erreur lors de la création de la ville:', error);
          this.toastService.show(error.message || 'Erreur lors de la création', 'error');
        }
      });
    }

    this.cdr.detectChanges();
  }

  handleDelete(): void {
    if (this.selectedVille) {
      this.isModalLoading = true;
      this.agenceService.delete_ville(this.selectedVille.id).subscribe({
        next: (response) => {
          console.log('Ville supprimée avec succès:', response);
          this.toastService.show('Ville supprimée avec succès', 'success');
          this.loadData();
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedVille = null;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Erreur lors de la suppression de la ville:', error);
          this.toastService.show(error.message || 'Erreur lors de la suppression', 'error');
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedVille = null;
          this.cdr.detectChanges();
        }
      });
    }
  }

  handleCancel(): void {
    this.showConfirm = false;
    this.selectedVille = null;
    this.cdr.detectChanges();
  }

  handleRetry(): void {
    this.showConfirm = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.isError = false;
    this.selectedVille = null;
    this.cdr.detectChanges();
  }

  onAction(event: { actionId: string; row: any }): void {
    console.log('Action', event);
    if (event.actionId === 'edit') {
      this.selectedVille = event.row;
      this.loadPays(); // Recharger les pays avant d'ouvrir le dialog
      this.openDialog('edit', event.row);
    } else if (event.actionId === 'delete') {
      this.showConfirm = true;
      this.selectedVille = event.row;
    }
  }
}



