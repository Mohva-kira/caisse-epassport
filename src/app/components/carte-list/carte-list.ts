import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Inject, Input, Output } from '@angular/core';
import { UntypedFormBuilder } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgIcon, NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroXMark } from '@ng-icons/heroicons/outline';
import { CarteService } from '../../pages/cartes/carte-service';
import { ModalSkeleton } from '../modal-skeleton/modal-skeleton';

@Component({
  selector: 'app-carte-list',
  imports: [CommonModule, NgIconComponent, ModalSkeleton],
  
  providers: [MatDatepickerModule,
      provideIcons({  heroXMark})
    ],
  templateUrl: './carte-list.html',
  styleUrl: './carte-list.css'
})
export class CarteList {
action: string;
  dialogTitle: string;
  list: any;
  showCartes: boolean = false;
  selectedCarte: any;
  carteList: any;
  myServices: any
  isLoading: boolean = true;
  @Output() facturierSelected = new EventEmitter<any>();
  @Output() serviceSelected = new EventEmitter<any>();
  @Output() closed = new EventEmitter<void>();
  isModalLoading: boolean = false;
  constructor(
    public dialogRef: MatDialogRef<CarteList>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    // public distributeurService: DistributeursService,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private carteService: CarteService
    
    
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
    this.selectedCarte = data;

    console.log('Selected facturier:', this.carteList);
    this.showCartes = true;
    

  }

  ngOnInit(){
    console.log('Facturier list', this.list);
    this.get_facturier_services()
  }

  get_facturier_services() {
    this.isModalLoading = true;
    this.carteService.getTypes().subscribe({
      next: (response: any) => {
        console.log('Facturier services', response);
        this.carteList = response.data;
        // this.services = response.data;
        // this.cdr.detectChanges();
        this.isLoading = false;
        this.isModalLoading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching facturier services:', error);
        this.isLoading = false;
        // Gérer l'erreur, afficher un message, etc.
      }
    });
  }

  nextStep() {
   
      
      this.data?.onNextCall(this.selectedCarte);
    }

  selectCarte(service: any){
   
    console.log('Selected service:', service);
    this.myServices = service;
    this.data?.onNextCall({event: 'selected', data: this.myServices, facturier: this.selectedCarte})
    
  }
}
