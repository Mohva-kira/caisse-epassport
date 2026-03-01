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
import { ServiceServicesList } from './service-services-list';
import { AdminTable } from '../../components/admin-table/admin-table';
import { Confirm } from '../../components/confirm/confirm';


@Component({
  selector: 'app-services',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable, Confirm
  ],
  templateUrl: './services.html',
  styleUrl: './services.css'
})
export class Services {

  constructor(private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private agentService: AgentsService, 
    private toastService: ToastService,
    private serviceService: ServiceServicesList
  ) {}

  fields : any = servicesFields

  

  step: number = 0;
  showModal : boolean = false;
  showAuthModal : boolean = false;
  showSuccessModal : boolean = false;
  successMessage: string = "Le dépôt a été effectué avec succès.";
  isLoading: boolean = false;
  columns: TableColumn[] = [
    // { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Nom', sortable: true },
    { key: 'description', label: 'Prénom', sortable: true },
    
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
  selectedService: any = null;
  showConfirm: boolean = false;
  loadData() {  
    this.isLoading = true;
    this.serviceService.getServices().subscribe({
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
    const dialogRef = this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: data,
        action,
        type: 'frais',
        step: this.step,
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

    this.isModalLoading = true;
    this.dialog.closeAll()
    this.cdr.detectChanges();
  
    
  

       if(this.selectedService) {
        data.id = this.selectedService.id;
       }
       
       // Créer le FormData et n'ajouter que les valeurs définies et valides
       const formData = new FormData();
       
       // Fonction helper pour nettoyer et valider les valeurs
       const addField = (key: string, value: any, isFile: boolean = false) => {
         if (value === undefined || value === null) return;
         
         if (isFile) {
           if (value instanceof File) {
             formData.append(key, value);
           } else if (typeof value === 'string' && value.trim() !== '') {
             formData.append(key, value);
           }
         } else {
           const stringValue = String(value).trim();
           if (stringValue !== '' && stringValue !== 'null' && stringValue !== 'undefined') {
             formData.append(key, stringValue);
           }
         }
       };
       
       // Ajouter les champs requis
       addField('name', data.name);
       addField('description', data.description);
       
       // Convertir les booléens en strings 'true' ou 'false'
       if (data.main !== undefined && data.main !== null) {
         formData.append('main', data.main);
       }
       
       if (data.is_transact !== undefined && data.is_transact !== null) {
         formData.append('is_transact', data.is_transact);
       }
       
       // Gérer le fichier icon
       addField('icon_img', data.icon_img, true);
       addField('icon', data?.icon || '', true);
       
       // Ajouter les champs optionnels seulement s'ils ont une valeur
       addField('icongroup', data.icongroup);
       addField('color', data.color);
       addField('url', data.url);
       
       // Ajouter l'id seulement pour les mises à jour
       if (data.id !== undefined && data.id !== null && data.id !== '') {
         formData.append('id', String(data.id));
       }


          this.serviceService.createService(formData).subscribe({
            next: (response) => {
              console.log('service créé avec succès:', response);
              // Vous pouvez ajouter une notification de succès ici
              if(data.id) {
                this.toastService.show('Service mis à jour avec succès', 'success')
              } else {
                this.toastService.show('Service créé avec succès', 'success')
              }
              this.isLoading = false
              this.isModalLoading = false
              this.isModalError = false
              this.isError = false
              this.loadData()
              this.cdr.detectChanges();
              this.dialog.closeAll(); // Fermer le dialogue de formulaire
            }
            ,
            error: (error) => {
              console.error('Erreur lors de la création du service:', error);
              this.toastService.show(error.message, 'error')
              this.isLoading = false
              
              this.isModalLoading = false
              this.isModalError = true
              this.isError = true
              this.cdr.detectChanges();

              // Vous pouvez ajouter une notification d'erreur ici
            }
          });

       
        
        // Déclencher manuellement la détection de changements
        this.cdr.detectChanges();
  
  }

 
  activate_or_disable_service(data: any) {
    this.dialog.closeAll()
    this.cdr.detectChanges();
    this.isModalLoading = true;
    this.showConfirm = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();
    


    data.item_id = this.selectedService.id;
    data.activate = data.activate ? false : true;
    this.serviceService.activate_or_disable_service(data).subscribe({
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
 
  handleRetry(){
    this.showAuthModal = false;
    this.isLoading = true;
    this.isModalError = false;
    this.isError = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.step = 0;
    this.loadData();
  }


  handleClose(){
    this.step = 0;

    this.showAuthModal = false;
    this.showModal = false;
    this.showSuccessModal = false;
    this.isError = false;
    this.loadData()
  }


  async handleDelete() {
    // Votre logique de suppression


   await this.activate_or_disable_service(this.selectedService)

  
  }
  
  handleCancel() {
    this.showConfirm = false;
  }
  onAction(e: { actionId: string; row: any }) {
    console.log('Action received:', e);
    if(e.actionId === 'view') { /* voir */ }
    if(e.actionId === 'edit') { this.selectedService = e.row; this.openDialog('edit', e.row) }
    if (e.actionId === 'delete') { 
      this.selectedService = e.row; 
      this.showConfirm = true;
    
    }
  }

}
