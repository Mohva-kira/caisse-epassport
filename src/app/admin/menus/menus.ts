import { Component } from '@angular/core';
import { TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import {  menusFields } from '../../constants/fields';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';

import { ChangeDetectorRef } from '@angular/core';

import { Router } from '@angular/router';

import { ToastService } from '../../components/toast-component/toats-service';
import { CommonModule } from '@angular/common';
import { MenusService } from './menus-service';
import { ActivateModal } from '../../components/activate-modal/activate-modal';
import { AdminTable } from '../../components/admin-table/admin-table';


@Component({
  selector: 'app-menus',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    AdminTable,
    ActivateModal,
    AllFieldsFormComponent
  ],
  templateUrl: './menus.html',
  styleUrl: './menus.css'
})
export class Menus {
 constructor(private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private menusService: MenusService,
    private toastService: ToastService
  ) {}

  menusFields: any = menusFields;

  fields2 : any = menusFields

  isLoading: boolean = false;
  showModal : boolean = false;
  showAuthModal : boolean = false;
  showSuccessModal : boolean = false;
  successMessage: string = "Le dépôt a été effectué avec succès.";
  isUpdating: boolean = false;
  selected: any = null;
  columns: TableColumn[] = [
    { key: 'label', label: 'Nom', sortable: true },
    { key: 'route', label: 'Lien', sortable: true },
    { key: 'createdAt', label: 'Date', sortable: true, format: 'date' },
    { key: 'activate', label: 'Statut', sortable: true },
  
  ];
  
  filters: TableFilter[] = [
    { key: 'label', label: 'Nom', placeholder: 'Nom' },
    { key: 'route', label: 'Lien', placeholder: 'Lien' },
    
    
  ];

  actions: TableAction[] = [
    { id: 'edit', label: 'Mise à jour', icon: 'edit' },
    { id: 'delete', label: 'Suppr', confirm: true, icon: 'delete' },
  ];
    
  data: any = [
   
  ];
  
  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  


  user: any = JSON.parse(localStorage.getItem('epassportUser') || '{}');

  filtersValues: any = {};
  activate = {title: 'Voulez-vous vraiment activer/désactiver ce menu ?', message: 'Cette action désactivera ce contenue .', action: 'activate' };
  showActiveModal: boolean = false;

  onFilterChange(filters: any) {
    this.filtersValues = filters;
    this.loadData();
  }
  

  loadData() {  
    this.isLoading = true;
    // console.log('Chargement des données avec les filtres:', this.filtersValues);
    this.menusService.getMenus().subscribe({
      next: (res) => {
        // console.log('Menus récupérés', res.data);
      
          this.data = res.data; // Met à jour les données avec les partenaires récupérés
          this.pagination.total = this.data.length; // Met à jour le total pour la pagination
          this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors de la récupération des menus', err);
        if(err.includes('401')) {
          this.toastService.show(err.message, 'error');
          this.router.navigate(['/auth']);
          localStorage.clear();
          return;
        }
        this.toastService.show(err.message, 'error');
        this.isLoading = false;
      }
    });

    this.isLoading = false;
    // Simule le chargement des données
    this.pagination.total = this.data.length;
  }

  updateRecord(updatedRecord: any) {
    const index = this.data?.findIndex((item : any) => item?.name === updatedRecord.name);
    if (index !== -1) {
      this.data[index] = { ...this.data[index], ...updatedRecord };
    }
  }
  refreshTable() {
    // Logique pour rafraîchir la table si nécessaire
  }

  ngOnInit() {
    this.loadData();
  }

  checkAlias(alias: string) {
    // console.log('Checking alias:', alias);
    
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
     
        fields: this.fields2,
        
        onFunctionCall: this.formSubmit.bind(this), // Passez la fonction ici
       
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result : any) => {
      if (result) {
        if (action === 'add') {
          this.loadData();
        } else {
          this.updateRecord(result);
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

 
  formSubmit(data: any) {
    // console.log('Les données envoie', data);
    // if(this.isUpdating) {
    //   this.isUpdating = false;
    //   data.id = this.selected.id;
    //   this.menusService.updateMenu(data).subscribe({
    //     next: (res) => {
    //       // console.log('Menus mis à jour', res);
    //       this.toastService.show(res.message, 'success');
    //         this.loadData(); // Recharger les données pour mettre à jour la table
    //         this.dialog.closeAll();
    //         this.cdr.detectChanges();
    //     },
    //     error: (err) => {
    //       // console.error('Erreur lors de la mise à jour du partenaire', err);
    //       this.toastService.show(err.message, 'error');
    //     }
    //   });
    //   this.dialog.closeAll();
    //   this.loadData();
    //   return;
    // }
    this.menusService.addMenu(data).subscribe({
      next: (res) => {
        // console.log('Menu ajouté', res);
  
        this.toastService.show(res.message, 'success');
          this.loadData(); // Recharger les données pour mettre à jour la table
          this.dialog.closeAll();

          this.cdr.detectChanges();
      },
      error: (err) => {
        // console.error('Erreur lors de l\'ajout du partenaire', err);
       this.toastService.show(err.message, 'error');
      }
    });
    

  
  }

  validerCode(e: any) {
   
  //  console.log('Code entré:', e);
    this.showAuthModal = false;

    this.showSuccessModal = true
    
  }

  openDetailDialog(item: any) {
    this.selected = item;
    this.router.navigate(['/menus/', item.id]);
    this.dialog.open(AllFieldsFormComponent, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: item,
      },
    });
  }

  confirmerDepot() {
    // Utiliser setTimeout pour éviter l'erreur
    
    setTimeout(() => {
      this.showModal = false;  
      this.formSubmit({})

      this.cdr.detectChanges();
    }, 0);
 
    // Logique pour showActiveModaler le dépôt
  }


  onAction(actionId: string, item: any) {
    console.log('Action:', actionId, item);  

    if(actionId === 'view') {
      this.selected = item;
      this.router.navigate(['/menus/', item.id]);
    }


    if(actionId === 'edit') { 
      this.isUpdating = true;
      // console.log('maj', e);
      this.selected = item;
      this.openDialog('edit', item);
    }
    if (actionId === 'delete') { 
      this.selected = item;
      this.showActiveModal = true;

    }
  }

  onModalConfirm() {
    // console.log('Modal confirmée pour le row:', this.selected);
    if (this.selected) {
      this.activateOrDisable(this.selected, !this.selected.activate);
      this.showActiveModal = false;
      
    }
  }

  activateOrDisable(row: any, status: boolean) {
    if(!row || !row.id) {
      // console.error('Partenaire invalide pour l\'activation/désactivation', row);
      return;
    }

    if(row.activate === true) {
      status = false;
    }
    else {
      status = true;
    }

    // console.log('Activation/Désactivation du row:', row, 'Nouveau statut:', status);
    this.menusService.activate_desactivate_menu({ item_id: row.id,  status }).subscribe({
      next: (res) => {
        // console.log('Type de passport mis à jour', res);
        this.toastService.show(`Centre ${status ? 'activé' : 'désactivé'} avec succès`, 'success');
         
          this.loadData(); // Recharger les données pour mettre à jour la table
          this.cdr.detectChanges();
          this.dialog.closeAll();
          
      },
      error: (err) => {
        console.error('Erreur lors de la mise à jour du centre', err);
        this.toastService.show(err.message, 'error');
      }
    });
  }

  fermer(){
    this.showActiveModal = false
  }

}
