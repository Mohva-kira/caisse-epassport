import { RolesService } from './roles-service';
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
  roleFields,
} from '../../constants/fields';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';

import { ChangeDetectorRef } from '@angular/core';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { Error } from '../../components/error/error';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { Skeleton } from '../../components/skeleton/skeleton';
import { CommonModule } from '@angular/common';
import { Toast, ToastService } from '../../components/toast-component/toats-service';

import { ServicesService } from '../../services/services-service';

import { AdminTable } from '../../components/admin-table/admin-table';
import { Confirm } from '../../components/confirm/confirm';
import { MenusService } from '../menus/menus-service';
import { RolesDetails } from '../../components/roles-details/roles-details';



@Component({
  selector: 'app-roles',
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
  templateUrl: './roles.html',
  styleUrl: './roles.css',
})
export class Roles {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private rolesService: RolesService,
    private menusService: MenusService
  ) {}

  fields: any = roleFields;

  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = 'Le rôle a été créé avec succès.';
  isLoading: boolean = false;
  columns: TableColumn[] = [
    { key: 'name', label: 'Nom', sortable: true},
    { key: 'description', label: 'Description', sortable: true},
    { key: 'createdAt', label: 'Date', sortable: true, format: 'date' },
    { key: 'activate', label: 'Statut', sortable: true},
  ];

  filters: TableFilter[] = [
    // { key: 'type', type: 'text', label: 'Type' },
    // { key: 'recepteur', label: 'Récepteur', type: 'text' },
  ];

  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };

  actions: TableAction[] = [
    {id: 'view', label: 'Voir', icon: 'eye'},
    { id: 'edit', label: 'Modifier', icon: 'edit' },
    { id: 'delete', label: 'Supprimer', confirm: true, icon: 'delete' },
  ];

  pageSize = 10;

  // Données mock
  data = [];

  isModalLoading: boolean = false;
  isModalError: boolean = false;
  isError: boolean = false;
  errorMessage: string = '';
  selectedRole: any = null;
  showConfirm: boolean = false;
  roleData: any = null;
  menuList: any = [];

  loadData() {
    this.isLoading = true;

      this.rolesService.getRoles().subscribe({
      next: (response) => {
        console.log('Rôles récupérés avec succès:', response);
        this.data = response.data || [];
        this.pagination.total = response.data?.length || 0;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Erreur lors de la récupération des rôles:', error);
          this.isLoading = false;
          this.isError = true;
          this.cdr.detectChanges();
        },
    });
  }


  getMenus() {
    this.menusService.getMenus().subscribe({
      next: (response) => {
        this.menuList = response.data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des menus:', error);
        this.cdr.detectChanges();
      },
    });
  }


  openDetail(action: 'add' | 'view', row: any) {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(RolesDetails, {
      width: '70vw',
      maxWidth: '100vw',
      maxHeight: '90vh',
      data: {
        distributeurs: row,
        row: row,
        type: 'roles',
        menuList: this.menuList,
        fields: this.fields,
        onCancel: () => {
          this.dialog.closeAll();
        },
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        if (action === 'add') {
          this.loadData();
        } else {
          this.loadData();
        }
        this.refreshTable();
      }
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
    this.getMenus();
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
      
      
      

     
    if(this.roleData ){
      data.id = this.roleData.id;
      this.rolesService.updateRole(data).subscribe({
        next: (response) => {
          console.log('Rôle mis à jour avec succès:', response);
          this.toastService.show('Rôle mis à jour avec succès', 'success');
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
          console.error('Erreur lors de la mise à jour du rôle:', error);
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


      this.rolesService.createRole(data).subscribe({
        next: (response) => {
          console.log('Rôle créé avec succès:', response);
          // Vous pouvez ajouter une notification de succès ici
          this.toastService.show('Rôle créé avec succès', 'success');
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
            console.error('Erreur lors de la création du rôle:', error);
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

  activate_or_disable_role(data: any) {
    this.dialog.closeAll();
    this.cdr.detectChanges();
    this.isModalLoading = true;
    this.showConfirm = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();

    data.item_id = this.roleData.id;
    data.activate = data.activate ? false : true;
    this.rolesService.updateRole(data).subscribe({
      next: (response) => {
        console.log('Rôle activé ou désactivé avec succès:', response);
        this.isModalLoading = false;
        this.isModalError = false;
        this.isError = false;
        this.loadData();
        this.cdr.detectChanges();
        this.dialog.closeAll();
      },
      error: (error) => {
        console.error('Erreur lors de la suppression du rôle:', error);
        this.isModalLoading = false;
        this.isModalError = true;
        this.isError = true;
        this.cdr.detectChanges();
      },
    });
  }

  formSubmit(data: any) {
    this.rolesService.addMenuToRole(data).subscribe({
      next: (response) => {
        console.log('Rôle créé avec succès:', response);
        this.toastService.show('Rôle créé avec succès', 'success');
        this.loadData();
      },
    });
  }

  submitPermissions(data: any) {
    console.log('Submit permissions', data);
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

    this.showAuthModal = false;
    this.showModal = false;
    this.showSuccessModal = false;
    this.isError = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.cdr.detectChanges();
    this.loadData();
  }

  async handleDelete() {
    // Votre logique de suppression

    await this.activate_or_disable_role(this.roleData);
  }

  handleCancel() {
    this.showConfirm = false;
  }
  onAction(e: { actionId: string; row: any }) {
    console.log('Action received:', e);
    if (e.actionId === 'view') {
      this.roleData = e.row;
      this.openDetail('view', e.row);
    }
    if (e.actionId === 'edit') {
      this.step = 3;
      this.roleData = e.row;
      this.openDialog('edit', e.row);
      this.cdr.detectChanges();
    }
    if (e.actionId === 'delete') {
      this.roleData = e.row;
      this.showConfirm = true;
    }
  }
}
