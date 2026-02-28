import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Inject, Input, Output } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgIcon, NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroXMark } from '@ng-icons/heroicons/outline';
import { FactureService } from '../../pages/factures/facture-service';
import { ModalSkeleton } from "../modal-skeleton/modal-skeleton";
import { ToastService } from '../toast-component/toats-service';


@Component({
  selector: 'app-faturier-list',
  imports: [CommonModule, NgIconComponent, ModalSkeleton],
  
providers: [MatDatepickerModule,
    provideIcons({  heroXMark})
  ],
  templateUrl: './faturier-list.html',
  styleUrl: './faturier-list.css'
})
export class FaturierList {
  action: string;
  dialogTitle: string;
  list: any;
  showServices: boolean = false;
  selectedFacturier: any;
  servicesList: any;
  myServices: any
  isLoading: boolean = false;
  @Output() facturierSelected = new EventEmitter<any>();
  @Output() serviceSelected = new EventEmitter<any>();
  @Output() closed = new EventEmitter<void>();
  constructor(
    public dialogRef: MatDialogRef<FaturierList>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    // public distributeurService: DistributeursService,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private factureService: FactureService, 
    private toastSerive: ToastService
    
  ) {
    console.log('Affecting data', data);

    this.action = data.action;
    this.dialogTitle = data.title ? data.title : this.action === 'edit' ? 'Mise à jour' : 'Nouveau';
    
    this.list =  data.facturierList; // Initialise les données du distributeur

    

    
  }

  selectFacturier(data: any ){
    if(this.isLoading) {
      console.log('Loading, please wait...');
      return;
    }
    this.selectedFacturier = data;

    console.log('Selected facturier:', this.servicesList);
    this.showServices = true;
    

  }

  ngOnInit(){
    console.log('Facturier list', this.list);
    this.get_facturier_services()
  }

  get_facturier_services() {
    this.isLoading = true;
    this.factureService.get_facturier_services(1).subscribe({
      next: (response: any) => {
        console.log('Facturier services', response);
        this.servicesList = response.data;
        // this.list =  response.data
        // this.services = response.data;
        // this.cdr.detectChanges();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching facturier services:', error);
        this.toastSerive.show('Erreur lors de la récupération des services des facturiers.' + error.message, 'error');
        this.isLoading = false
        // Gérer l'erreur, afficher un message, etc.
      }
    });
  }

  nextStep() {
   
      
      this.data?.onNextCall(this.selectedFacturier);
    }

  selectService(service: any){
   
    console.log('Selected service:', service);
    this.myServices = service;
    this.data?.onNextCall({event: 'selected', data: this.myServices, facturier: this.selectedFacturier})
    
  }

  closeDialog() {
    this.dialogRef.close();
    this.closed.emit();
  }

}
