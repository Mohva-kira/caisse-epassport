import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { communeFields, currencyFields } from '../../constants/fields';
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
  selector: 'app-currency',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable, Confirm
  ],
  templateUrl: './currency.html',
  styleUrl: './currency.css',
})
export class Currency {

  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private agenceService: AgenceService
  ) {}

  fields: any = currencyFields;

  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = "La commune a été créée avec succès.";
  isLoading: boolean = false;
  columns: TableColumn[] = [
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'code', label: 'Code', sortable: true },
    { key: 'symbol', label: 'Symbole', sortable: true },
  ];

  filters: TableFilter[] = [
    { key: 'name', type: 'text', label: 'Nom' },
    { key: 'code', type: 'text', label: 'Code' },
    { key: 'symbol', type: 'text', label: 'Symbole' },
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
  selectedCurrency: any = null;

  loadData() {  
    this.isLoading = true;
    this.isError = false;
    this.agenceService.get_currencies().subscribe({
      next: (response) => {
        console.log('Devises récupérées avec succès:', response);
        this.data = response.data || [];
        this.pagination.total = this.data.length;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des devises:', error);
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = error.message || "Erreur lors de la récupération des devises";
        this.cdr.detectChanges();
      }
    });  
  }

 

  ngOnInit(): void {
    this.loadData();
  }

  addNew(): void {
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
      if (data.ville_id) {
        formData.ville_id = data.ville_id;
      } else if (data.ville && data.ville.id) {
        formData.ville_id = data.ville.id;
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
        onPreviousCall: () => {
          this.step = Math.max(this.step - 1, 0);
          if(this.step === 0){
            this.dialog.closeAll();
          }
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
      }
    });
  }

  formNext(data: any) {
    console.log('Form data received:', data);

      this.agenceService.create_currency(data).subscribe({
        next: (response) => {
          console.log('Devise créée avec succès:', response);
          this.toastService.show('Devise créée avec succès', 'success');
          this.loadData();
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.cdr.detectChanges();
          this.dialog.closeAll();
        },
        error: (error) => {
          console.error('Erreur lors de la création de la devise:', error);
          this.toastService.show(error.message || 'Erreur lors de la création', 'error');
        }
      });
      this.cdr.detectChanges();
    }

   


  handleDelete(): void {
    if (this.selectedCurrency) {
      this.isModalLoading = true;
      this.agenceService.activate_or_disable_currency(this.selectedCurrency.id).subscribe({
        next: (response) => {
          console.log('Devise supprimée avec succès:', response);
          this.toastService.show('Devise supprimée avec succès', 'success');
          this.loadData();
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedCurrency = null;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Erreur lors de la suppression de la devise:', error);
          this.toastService.show(error.message || 'Erreur lors de la suppression', 'error');
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedCurrency = null;
          this.cdr.detectChanges();
        }
      });
    }
  }

  handleCancel(): void {
    this.showConfirm = false;
    this.selectedCurrency = null;
    this.cdr.detectChanges();
  }

  handleRetry(): void {
    this.showConfirm = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.isError = false;
    this.selectedCurrency = null;
    this.cdr.detectChanges();
  }

  onAction(event: { actionId: string; row: any }): void {
    console.log('Action', event);
    if (event.actionId === 'edit') {
      this.selectedCurrency = event.row;
      this.openDialog('edit', event.row);
    } else if (event.actionId === 'delete') {
      this.showConfirm = true;
      this.selectedCurrency = event.row;
    }
  }

}
