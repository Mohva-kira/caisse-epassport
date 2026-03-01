import { Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { depotFields, depotFields2, facturierFields, servicesFields, userFields, zoneFields } from '../../constants/fields';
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
import { FacturierService } from '../facturier/facturier-service';
import { Confirm } from '../../components/confirm/confirm';
import { AgentsService } from '../agents/agents-service';
import { AgenceService } from '../../admin/reseaux/agence-service';

@Component({
  selector: 'app-zones',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    Error, 
    ModalSkeleton,
    Skeleton, CommonModule, Error, ModalSkeleton, AdminTable, Confirm
  ],
  templateUrl: './zones.html',
  styleUrl: './zones.css',
})
export class Zones {
 constructor(private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    
    private toastService: ToastService,
    private agenceService: AgenceService
  ) {}

  fields : any = zoneFields

  step: number = 0;
  showModal : boolean = false;
  showAuthModal : boolean = false;
  showSuccessModal : boolean = false;
  successMessage: string = "Le dépôt a été effectué avec succès.";
  isLoading: boolean = false;
  columns: TableColumn[] = [
    // { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Nom', sortable: true },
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

  // Données mock
  data = [];

  isModalLoading: boolean = false;
  isModalError: boolean = false;
  isError: boolean = false;
  errorMessage: string = "";
  selectedAgent: any = null;
  showConfirm: boolean = false;
  selectedZone: any = null;

  loadData() {  
    this.isLoading = true;
    this.isError = false;
    this.agenceService.get_zones_by_agent().subscribe({
      next: (response) => {
        console.log('Zones récupérées avec succès:', response);
        this.data = response.data || [];
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des zones:', error);
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = error.message;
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
    const dialogRef = this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: data,
        action,
        type: 'zone',
        step: undefined,
       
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
     
      
      }
    });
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
      
      if(this.selectedZone) {
        data.id = this.selectedZone.id;
      }
          this.agenceService.create_zone(data).subscribe({
            
            next: (response) => {
              console.log('Zone créée avec succès:', response);
              // Vous pouvez ajouter une notification de succès ici
              if(data.id) {
                this.toastService.show('Zone mis à jour avec succès', 'success')
              } else {
                this.toastService.show('Zone créée avec succès', 'success')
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
              console.error('Erreur lors de la création de la zone:', error);
              this.toastService.show(error.message, 'error')
              // Vous pouvez ajouter une notification d'erreur ici
            }
          });
       

       
        
        // Déclencher manuellement la détection de changements
        this.cdr.detectChanges();
  
  }

  handleDelete(): void {
    this.showConfirm = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();
    this.dialog.closeAll();
  }
  handleCancel(): void {
    this.showConfirm = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();
    this.dialog.closeAll();
  }
  handleRetry(): void {
    this.showConfirm = false;
    this.isModalLoading = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();
    this.dialog.closeAll();
  }

  onAction(event: { actionId: string; row: any }): void {
    console.log('Action', event);
    if (event.actionId === 'edit') {
      this.openDialog('edit', event.row);
    } else if (event.actionId === 'delete') {
      this.showConfirm = true;
      this.selectedZone = event.row;
    }
  }
}
