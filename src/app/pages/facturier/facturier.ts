import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { depotFields, depotFields2, facturierFields, servicesFields, userFields } from '../../constants/fields';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';

import { ChangeDetectorRef } from '@angular/core';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { SuccessModal } from '../../components/success-modal/success-modal';
// import { ServicessService } from './Servicess-service';
import { Error } from '../../components/error/error';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { Skeleton } from '../../components/skeleton/skeleton';
import { CommonModule } from '@angular/common';
import { Toast, ToastService } from '../../components/toast-component/toats-service';

import { ServicesService } from '../../services/services-service';

import { AdminTable } from '../../components/admin-table/admin-table';
import { FactureService } from '../factures/facture-service';
import { FacturierService } from './facturier-service';
import { Confirm } from '../../components/confirm/confirm';

@Component({
  selector: 'app-facturier',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable, Confirm
  ],
  templateUrl: './facturier.html',
  styleUrl: './facturier.css'
})
export class Facturier {
 constructor(private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    
    private toastService: ToastService,
    private facturierService: FacturierService
  ) {}

  fields : any = facturierFields

  

  step: number = 0;
  showModal : boolean = false;
  showAuthModal : boolean = false;
  showSuccessModal : boolean = false;
  successMessage: string = "Le dépôt a été effectué avec succès.";
  isLoading: boolean = false;
  columns: TableColumn[] = [
    // { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'phone', label: 'Téléphone', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    
    { key: 'createdAt', label: 'Date', sortable: true, format: 'date',  },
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
  errorMessage: string = "";
  selectedFacturier: any = null;
  showConfirm: boolean = false;
  loadData() {  
    this.isLoading = true;
    this.facturierService.get_facturiers().subscribe({
      next: (response) => {
        console.log('Servicess récupérés avec succès:', response);
        // Mettre à jour les données de la table avec la réponse de l'API
        this.data = response.data || []; // Assurez-vous que la réponse contient une propriété 'Servicess'
        this.pagination.total = response.data?.length; // Mettre à jour le total pour la pagination
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges(); // Déclencher la détection de changements
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des Servicess:', error);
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
    const dialogRef = this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      height: 'auto',
      maxHeight: '90vh',
      data: {
        distributeurs: data,
        action,
       
        fields:  this.fields ,
        onNextCall: this.formNext.bind(this), // Passez la fonction ici
        onPreviousCall: () => {
          this.step = Math.max(this.step - 1, 0);
          if(this.step === 0) {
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
        this.refreshTable();
      
      }
    });
  }

  addNew() {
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

    let randomnAccount = Math.floor(100000000 + Math.random() * 900000000).toString();
    let randomnAlias = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    
      // const myData = {
      //   Services: data,
      //   account: {
      //     "account_number": randomnAccount,
      //     "alias": randomnAlias,
      //     "account_type": "CURRENT",
      //     "currency": "string",
      //     "status": "ACTIVE",
      //     "opening_date": "2025-09-03T09:27:39.829Z"
      //   }
      // }
      
      if(this.selectedFacturier) {
        data.id = this.selectedFacturier.id;
      }
          this.facturierService.create_facturier(data).subscribe({
            
            next: (response) => {
              console.log('Facturier créé avec succès:', response);
              // Vous pouvez ajouter une notification de succès ici
              if(data.id) {
                this.toastService.show('Facturier mis à jour avec succès', 'success')
              } else {
                this.toastService.show('Facturier créé avec succès', 'success')
              }
              this.loadData();
              this.isLoading = false
              this.isModalLoading = false
              this.isModalError = false
              this.isError = false
              this.cdr.detectChanges();
              this.dialog.closeAll(); // Fermer le dialogue de formulaire
            }
            ,
            error: (error) => {
              console.error('Erreur lors de la création du facturier:', error);
              this.toastService.show(error.message, 'error')
              // Vous pouvez ajouter une notification d'erreur ici
            }
          });
       

       
        
        // Déclencher manuellement la détection de changements
        this.cdr.detectChanges();
  
  }

  validerCode(e: any) {
   
   console.log('Code entré:', e);
    this.showAuthModal = false;
    this.step = 1
    this.showSuccessModal = true
    
  }


  activate_or_disable_service(data: any) {
    this.dialog.closeAll()
    this.cdr.detectChanges();
    this.isModalLoading = true;
    this.showConfirm = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();
    


    data.item_id = this.selectedFacturier.id;
    data.activate = data.activate ? false : true;
    this.facturierService.activate_or_disable_facturier(data).subscribe({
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
        this.cdr.detectChanges();
      }
    });
  }
 

  

  async handleDelete() {
    // Votre logique de suppression


   await this.activate_or_disable_service(this.selectedFacturier)

  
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


  onAction(e: { actionId: string; row: any }) {
    console.log('Action:', e);
    console.log('Item:', e.row);
    this.selectedFacturier = e.row;  
    if(e.actionId === 'view') { /* voir */ }
    if(e.actionId === 'edit') { this.openDialog('edit', e.row) }
    if (e.actionId === 'delete') { 
        console.log('delete', e.row);
      this.showConfirm = true;
      this.cdr.detectChanges();
      this.selectedFacturier = e.row;
    }
  }

}
