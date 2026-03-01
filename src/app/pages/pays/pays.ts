import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { paysFields } from '../../constants/fields';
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
  selector: 'app-pays',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable, Confirm
  ],
  templateUrl: './pays.html',
  styleUrl: './pays.css',
})
export class Pays {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private agenceService: AgenceService
  ) {}

  fields: any = paysFields;

  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = "Le pays a été créé avec succès.";
  isLoading: boolean = false;
  columns: TableColumn[] = [
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'code', label: 'Code', sortable: true },
  ];

  filters: TableFilter[] = [
    { key: 'name', type: 'text', label: 'Nom' },
    { key: 'code', type: 'text', label: 'Code' },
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
  selectedPays: any = null;
  currencies: any[] = [];
  loadData() {  
    this.isLoading = true;
    this.isError = false;
    this.agenceService.get_countries().subscribe({
      next: (response) => {
        console.log('Pays récupérés avec succès:', response);
        this.data = response.data || [];
        this.pagination.total = this.data.length;

        this.loadCurrencies();
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des pays:', error);
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = error.message || "Erreur lors de la récupération des pays";
        this.cdr.detectChanges();
      }
    });  

    this.loadCurrencies();


  }

  loadCurrencies() {
    this.agenceService.get_currencies().subscribe({
      next: (response) => {
        console.log('Devises récupérées avec succès:', response);
        this.currencies = response.data || [];
        const currencyField = this.fields.find((f: any) => f.field_id === 'currency_id');
        if (currencyField) {
          currencyField.options = this.currencies.map((currency: any) => ({
            value: currency.id,
            label: currency.name
          }));
        }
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
    const dialogRef = this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: data,
        action,
        type: 'pays',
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

    if (this.selectedPays) {
      data.id = this.selectedPays.id;
      this.agenceService.create_country(data).subscribe({
        next: (response) => {
          console.log('Pays mis à jour avec succès:', response);
          this.toastService.show('Pays mis à jour avec succès', 'success');
          this.loadData();
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.selectedPays = null;
          this.cdr.detectChanges();
          this.dialog.closeAll();
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour du pays:', error);
          this.toastService.show(error.message || 'Erreur lors de la mise à jour', 'error');
        }
      });
    } else {
      this.agenceService.create_country(data).subscribe({
        next: (response) => {
          console.log('Pays créé avec succès:', response);
          this.toastService.show('Pays créé avec succès', 'success');
          this.loadData();
          this.isLoading = false;
          this.isModalLoading = false;
          this.isModalError = false;
          this.isError = false;
          this.cdr.detectChanges();
          this.dialog.closeAll();
        },
        error: (error) => {
          console.error('Erreur lors de la création du pays:', error);
          this.toastService.show(error.message || 'Erreur lors de la création', 'error');
        }
      });
    }

    this.cdr.detectChanges();
  }

  handleDelete(): void {
    if (this.selectedPays) {
      this.isModalLoading = true;
      this.agenceService.activate_or_disable_country(this.selectedPays.id).subscribe({
        next: (response) => {
          console.log('Pays activé ou désactivé avec succès:', response);
          this.toastService.show('Pays activé ou désactivé avec succès', 'success');
          this.loadData();
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedPays = null;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Erreur lors de l\'activation ou de la désactivation du pays:', error);
          this.toastService.show(error.message || 'Erreur lors de l\'activation ou de la désactivation', 'error');
          this.isModalLoading = false;
          this.showConfirm = false;
          this.selectedPays = null;
          this.cdr.detectChanges();
        }
      });
    }
  }

  handleCancel(): void {
    this.showConfirm = false;
    this.selectedPays = null;
    this.cdr.detectChanges();
  }

  handleRetry(): void {
    this.showConfirm = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.isError = false;
    this.selectedPays = null;
    this.cdr.detectChanges();
  }

  onAction(event: { actionId: string; row: any }): void {
    console.log('Action', event);
    if (event.actionId === 'edit') {
      this.selectedPays = event.row;
      this.openDialog('edit', event.row);
    } else if (event.actionId === 'delete') {
      this.showConfirm = true;
      this.selectedPays = event.row;
    }
  }
}

