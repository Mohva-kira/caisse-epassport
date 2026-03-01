import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { agentFields, depotFields, depotFields2, userFields } from '../../constants/fields';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';

import { ChangeDetectorRef } from '@angular/core';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { AgentsService } from './agents-service';
import { Error } from '../../components/error/error';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { Skeleton } from '../../components/skeleton/skeleton';
import { CommonModule } from '@angular/common';
import { Toast, ToastService } from '../../components/toast-component/toats-service';
import { AdminTable } from '../../components/admin-table/admin-table';
import { AgenceService } from '../../admin/reseaux/agence-service';

@Component({
  selector: 'app-agents',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable
  ],
  templateUrl: './agents.html',
  styleUrl: './agents.css'
})
export class Agents {


  constructor(private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private agentService: AgentsService, 
    private toastService: ToastService,
    private agenceService: AgenceService
  ) {}

  fields : any = agentFields

  

  step: number = 0;
  showModal : boolean = false;
  showAuthModal : boolean = false;
  showSuccessModal : boolean = false;
  successMessage: string = "Le dépôt a été effectué avec succès.";
  isLoading: boolean = false;
  columns: TableColumn[] = [
    { key: 'lastname', label: 'Nom', sortable: true },
    { key: 'firstname', label: 'Prénom', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Téléphone', sortable: true,  },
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

  agences: any = [];

  loadData() {  
    this.isLoading = true;
    this.agenceService.get_agences({ page: 0, size: 50 }).subscribe({
      next: (response) => {
        console.log('Agences récupérées avec succès:', response);
        this.agences = response.data?.items || [];
        const field = this.fields.find((f: any) => f.field_id === 'agence_id');
        if (field) {
          field.options = this.agences.map((agence: any) => ({
            value: agence.id,
            label: agence.name
          }));
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des agences:', error);
        this.toastService.show(error.message, 'error')
        this.isLoading = false;
        this.isError = true;
        this.cdr.detectChanges();
      }
    });
    this.agentService.get_agents({ page: this.fetchedPagination.page, size: this.fetchedPagination.pageSize, agence_id: null }).subscribe({
      next: (response) => {
        console.log('Agents récupérés avec succès:', response);
        // Mettre à jour les données de la table avec la réponse de l'API
        this.data = response.data?.items || []; // Assurez-vous que la réponse contient une propriété 'agents'
        this.pagination.total = response.data?.meta.totalItems; // Mettre à jour le total pour la pagination
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges(); // Déclencher la détection de changements
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des agents:', error);
        this.toastService.show(error.message, 'error')
        this.isLoading = false;
        // this.isError = true;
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

    let randomnAccount = Math.floor(100000000 + Math.random() * 900000000).toString();
    let randomnAlias = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    console.log('Agent data', data)
      const myData = {
        ...data,
      
      }
      

          this.agentService.createAgent(myData).subscribe({
            next: (response) => {
              console.log('Agent créé avec succès:', response);
              // Vous pouvez ajouter une notification de succès ici
              this.toastService.show('Agent créé avec succès', 'error')

              this.dialog.closeAll(); // Fermer le dialogue de formulaire
            }
            ,
            error: (error) => {
              console.error('Erreur lors de la création de l\'agent:', error);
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

 
  handleRetry(){
    this.showAuthModal = false;
    this.isLoading = true;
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


  onAction(e: { actionId: string; row: any }) {

    if(e.actionId === 'view') { /* voir */ }
    if(e.actionId === 'edit') { this.openDialog('edit', e.row) }
    if (e.actionId === 'suppr') { /* supprimer */ }
  }


  onActionAdmin(e: {actionId: string; row: any}){

  }
  
}
