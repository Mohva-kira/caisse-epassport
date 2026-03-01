import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { depotFields, depotFields2, servicesFields, userFields } from '../../constants/fields';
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
import { AgentsService } from '../agents/agents-service';
import { ServicesService } from '../../services/services-service';

import { AdminTable } from '../../components/admin-table/admin-table';
import { FactureService } from '../factures/facture-service';
import { FacturierService } from '../facturier/facturier-service';
import { UsersServices } from './users-services';
import { Confirm } from "../../components/confirm/confirm";


@Component({
  selector: 'app-users',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error,
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable,
    Confirm
],
  templateUrl: './users.html',
  styleUrl: './users.css'
})
export class Users {
constructor(private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private agentService: AgentsService, 
    private toastService: ToastService,
    private userServices: UsersServices
  ) {}


  fields : any = userFields

  

  step: number = 0;
  showModal : boolean = false;
  showAuthModal : boolean = false;
  showSuccessModal : boolean = false;
  successMessage: string = "Le dépôt a été effectué avec succès.";
  isLoading: boolean = false;
  selectedUser: any = null;
  columns: TableColumn[] = [
    { key: 'full_name ', label: 'Nom', sortable: true },
    { key: 'phone_number', label: 'Téléphone', sortable: true },
    { key: 'username', label: 'Email', sortable: true },

    // { key: 'role.name', label: 'Role', sortable: true },
    
    // { key: 'createdAt', label: 'Date', sortable: true, format: 'date',  },
    { key: 'activate', label: 'Statut', sortable: true}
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
    { id: 'delete', label: 'Suppr', confirm: true, icon: 'delete' }
  ];

  pageSize = 10

  // Données mock
  data = [];

  
  isModalLoading: boolean = false;
  isModalError: boolean = false;
  isError: boolean = false;
  showConfirm: boolean = false;
  
  loadData() {  
    this.isLoading = true;
    this.userServices.getUsers({page: this.fetchedPagination.page, size: this.fetchedPagination.pageSize}).subscribe({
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
      }
    });
    // Simule le chargement des données
    this.pagination.total = this.data.length;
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

  checkAlias(alias: string) {
    console.log('Checking alias:', alias);
    
  }

  openDialog(action: 'add' | 'edit', data?: any) {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }

    // Préparer les données pour l'édition
    let distributeursData: any = {};

    if (action === 'edit' && data) {
      console.log('Données de l\'utilisateur pour édition:', data);
      
      // Mapper les données de l'utilisateur
      // Le role_id peut venir de data.role_id ou data.role.id
      const roleId = data.role_id || data.role?.id;
      
      distributeursData = {
        phone_number: data.phone_number || '',
        email: data.email || '',
        role_id: roleId ? Number(roleId) : '',
        password: '', // Ne pas pré-remplir le mot de passe pour des raisons de sécurité
      };

      // Inclure toutes les autres propriétés de l'utilisateur
      Object.keys(data).forEach(key => {
        if (!distributeursData.hasOwnProperty(key)) {
          distributeursData[key] = data[key];
        }
      });

      console.log('Données mappées de l\'utilisateur:', distributeursData);
    }

    const dialogRef = this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: action === 'edit' ? distributeursData : data,
        action,

        fields:  this.fields ,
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

  addNew() {
    this.selectedUser = null;
    this.openDialog('add');
  }

  next() {
    if ((this.pagination.page * this.pagination.pageSize) < this.pagination.total) {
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
    console.log('Données du formulaire:', data);
    console.log('Utilisateur sélectionné:', this.selectedUser);

    let randomnAccount = Math.floor(100000000 + Math.random() * 900000000).toString();
    let randomnAlias = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    if(this.selectedUser) {
      data.id = this.selectedUser.id;
      // S'assurer que role_id est bien défini
      if (!data.role_id && this.selectedUser.role_id) {
        data.role_id = Number(this.selectedUser.role_id);
      } else if (!data.role_id && this.selectedUser.role?.id) {
        data.role_id = Number(this.selectedUser.role.id);
      }
    }
    
    // Convertir role_id en nombre si ce n'est pas déjà fait
    if (data.role_id) {
      data.role_id = Number(data.role_id);
    }

    // Déterminer si on est en mode édition ou création
    const isEditMode = !!this.selectedUser && !!this.selectedUser.id;
    
    if (isEditMode) {
      // Mode édition : utiliser updateUser
      this.userServices.updateUser(data).subscribe({
        next: (response) => {
          console.log('Utilisateur mis à jour avec succès:', response);
          this.toastService.show('Utilisateur mis à jour avec succès', 'success');
          this.dialog.closeAll();
          this.loadData();
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
          this.toastService.show(error?.error?.message || error?.message || 'Erreur lors de la mise à jour', 'error');
        }
      });
    } else {
      // Mode création : utiliser createUser
      this.userServices.createUser(data).subscribe({
        next: (response) => {
          console.log('Utilisateur créé avec succès:', response);
          this.toastService.show('Utilisateur créé avec succès', 'success');
          this.dialog.closeAll();
          this.loadData();
        },
        error: (error) => {
          console.error('Erreur lors de la création de l\'utilisateur:', error);
          this.toastService.show(error?.error?.message || error?.message || 'Erreur lors de la création', 'error');
        }
      });
    }
       

       
        
        // Déclencher manuellement la détection de changements
        this.cdr.detectChanges();
  
  }

  validerCode(e: any) {
   
   console.log('Code entré:', e);
    this.showAuthModal = false;
    this.step = 1
    this.showSuccessModal = true
    
  }

  activate_or_disable_user(data: any) {
    this.dialog.closeAll()
    this.cdr.detectChanges();
    this.isModalLoading = true;
    this.showConfirm = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();
    


    data.item_id = this.selectedUser.id;
    data.activate = data.activate ? false : true;
    this.userServices.activate_or_disable_user(data).subscribe({
      next: (response) => {
        console.log('service activé ou désactivé avec succès:', response);
        this.isModalLoading = false;
        this.isModalError = false;
        this.isError = false;
        this.loadData();
        this.cdr.detectChanges();
        this.dialog.closeAll();
      },
      error: (error) => {
        console.error('Erreur lors de la suppression du service:', error);
        this.isModalLoading = false;
        this.isModalError = true;
        this.isError = true;
        this.toastService.show('Une erreur c\'est produite ' + error?.message, "error" )
        this.cdr.detectChanges();
      }
    });
  }

  async handleDelete() {
    // Votre logique de suppression


   await this.activate_or_disable_user(this.selectedUser)

  
  }
  
  handleCancel() {
    this.showConfirm = false;
  }

 
  handleRetry(){
    this.showAuthModal = false;
    this.isLoading = true;
    this.isModalError = false;
    this.step = 0;
    this.loadData();
  }

  handleClose(){
    this.showAuthModal = false;
    this.step = 0;
    this.loadData();
  }
  deleteuser(user: any): void {
    console.log('Suppression de la user', user);
    this.selectedUser = user;
    this.showConfirm = true;
    this.cdr.detectChanges();
  }

  onAction(e: { actionId: string; row: any }) {
    console.log('Action:', e);
    this.selectedUser = e.row;
    if(e.actionId === 'view') { /* voir */ }
    if(e.actionId === 'edit') { 
      this.selectedUser = e.row; // S'assurer que selectedUser est défini
      this.openDialog('edit', e.row);
    }
    if(e.actionId === 'delete') {
      this.deleteuser(e.row);
    }
  }
  
}
