import { Component, EventEmitter, Input, Output, Optional, ChangeDetectorRef, signal, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { AllFieldsFormComponent } from '../form-dialog/form-dialog.component';
import { 
  essentialCompteFields,
  accountLocationFields,
  accountIdentificationFields,
  accountProfessionalFields,
  accountBankingFields,
  accountFilesListFields
} from '../../constants/fields';
import { currentUser } from '../../constants/state';
import { CompteService } from '../../pages/comptes/compte-service';
import { ModalSkeleton } from '../modal-skeleton/modal-skeleton';

@Component({
  selector: 'app-open-account-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, AllFieldsFormComponent, ModalSkeleton],
templateUrl: './open-account-modal.html',
  styleUrl: './open-account-modal.css'
})
export class OpenAccountModal {
  @Input() mode: 'essential' | 'complete' = 'complete';
  @Input() loading = false;
  @Input() model: any = {};
  isSignaletique: boolean = false;
  isIdentification: boolean = false;
  isProfessionnelle: boolean = false;
  isBanque: boolean = false;
  selectedTab: any = 'signaletique';
  @Output() submitted = new EventEmitter<any>();
  @Output() closed = new EventEmitter<void>();
  fields: any[] = [...accountIdentificationFields, ...accountLocationFields];
  isLoading = true;
  formVisible = true; // force recréation du composant formulaire
  signaletiqueFields = {...accountIdentificationFields, ...accountLocationFields};
  step = 0
  user: any = currentUser()
  myData: any = {};
  accountType: any = null;
  countries : any[] = [];
  accountPiece : any = null;
  selectedAccount: any = null;
  isFiles: boolean = false;
  filesList: any[] = [];  
  filesToAdd: any[] = [];
  filesAdded: any[] = [];
  selectedFileName: string = '';


  constructor(private cdr: ChangeDetectorRef, public dialogRef: MatDialogRef<OpenAccountModal>,    @Inject(MAT_DIALOG_DATA) public data: any, private compteService: CompteService) {
    this.getFields();
    this.isSignaletique = this.selectedTab === 'signaletique';
    this.isIdentification = this.selectedTab === 'identification';
    this.isProfessionnelle = this.selectedTab === 'professionnelle';
    this.isBanque = this.selectedTab === 'banques';
    console.log('My datas:', data);
    this.step = data?.step || 0;
  }


  ngOnInit() {


    this.compteService.get_account_types().subscribe({
      next: (res) => {
        this.accountType = res.data;

        console.log('Types de compte récupérés:', this.accountType);
        // Trouver et mettre à jour le champ "type_account_id"
        essentialCompteFields.forEach((field) => {
          if (field.field_id === 'type_account_id') {
            field.options = this.accountType.map((type: any) => ({
              label: type.type_account.name,
              value: type.type_account.id,
            }));
          }
        });

        this.isLoading = false;
        this.cdr.detectChanges();
    
        console.log('Champs actualisés avec les types de compte:', essentialCompteFields);
      },
      error: (err) => {
        console.error('Erreur lors de la récupération des types de compte:', err);
      },
    });

    this.compteService.get_countries().subscribe( {
        next: (res) =>{ 
          this.countries = res.data

          console.log('Countries récupérés:', this.countries);
       // Trouver et mettre à jour le champ "type_account_id"
        essentialCompteFields.forEach((field) => {
          if (field.field_id === 'pays_residence_code') {
            field.options = res.data.map((type: any) => ({
              label: type.name,
              value: type.code,
            }));
          }
        });

        this.isLoading = false;
        this.cdr.detectChanges();


        },
        error: (err) => {
          console.error('Error fetching countries:', err);
  
        }
    });


    // this.compteService.get_types_pieces( ).subscribe( {
    //     next: (res) =>{ 
    //       this.accountPiece = res.data

    //       console.log('Types de pièces récupérés:', this.accountPiece);
    //    // Trouver et mettre à jour le champ "type_account_id"
    //     accountIdentificationFields.forEach((field) => {
    //       if (field.field_id === 'type_piece_id') {
    //         field.options = res.data.map((type: any) => ({
    //           label: type.type_piece.name,
    //           value: type.type_piece.id,
    //         }));
    //       }
    //     });

    //     },
    //     error: (err) => {
    //       console.error('Error fetching types de pièces:', err);
  
    //     }
    // });

   
        this.cdr.detectChanges();

  }
  

  

addFile(fileName: string) {
  if (!fileName || this.checkIfFileIsAlreadyAdded(fileName)) {
    return;
  }
  
  const fileToAdd = {
    id: Date.now(),
    name: fileName,
    file: null as File | null
  };
  
  this.filesToAdd.push(fileToAdd);
  this.filesAdded.push(fileToAdd);
  this.selectedFileName = '';
  this.cdr.detectChanges();
}

checkIfFileIsAlreadyAdded(fileName: string) {
  return this.filesAdded.some((f: any) => f.name === fileName);
}

removeFile(file: any) {
  this.filesToAdd = this.filesToAdd.filter((f: any) => f.id !== file.id);
  this.filesAdded = this.filesAdded.filter((f: any) => f.id !== file.id);
  this.cdr.detectChanges();
}

onFileSelected(event: any, fileItem: any) {
  const file = event.target.files[0];
  if (file) {
    fileItem.file = file;
    this.cdr.detectChanges();
  }
}

clearFiles() {
  this.filesToAdd = [];
  this.filesAdded = [];
  this.selectedFileName = '';
  this.cdr.detectChanges();
}

getFileStatusClass(file: any): string {
  if (this.checkIfFileIsAlreadyAdded(file.name)) {
    return 'bg-green-100 border-green-300 text-green-800';
  }
  return 'bg-yellow-100 border-yellow-300 text-yellow-800';
}

getFileItem(fileName: string): any {
  return this.filesAdded.find((f: any) => f.name === fileName);
}

  getFields(): void {
    const tabMap: Record<string, any[]> = {
      signaletique: essentialCompteFields,
      identification: accountIdentificationFields,
      professionnelle: accountProfessionalFields,
      banques: accountBankingFields
    };
    this.fields = tabMap[this.selectedTab] || [];
    console.log('Fields for tab', this.selectedTab, this.fields);
    this.cdr.markForCheck();
  }

  private mapFieldsByTab(tab: 'signaletique' | 'identification' | 'professionnelle' | 'banques' | 'files'): any[] {
    const tabMap: Record<string, any[]> = {
      signaletique: essentialCompteFields,
      identification: accountIdentificationFields,
      professionnelle: accountProfessionalFields,
      banques: accountBankingFields,
      
    };
    // clone pour déclencher OnChanges côté formulaire
    return [...(tabMap[tab] || [])];
  }

  selectTab(tab: 'signaletique' | 'identification' | 'professionnelle' | 'banques' | 'files') {
    this.isLoading = true;
    this.selectedTab = tab;
  
    // Met à jour les flags si utilisés dans le template
    this.isSignaletique = tab === 'signaletique';
    this.isIdentification = tab === 'identification';
    this.isProfessionnelle = tab === 'professionnelle';
    this.isBanque = tab === 'banques';
    this.isFiles = tab === 'files';
    this.isLoading = false;
  
    // Met à jour les champs et force la recréation du composant de formulaire
    this.fields = this.mapFieldsByTab(tab);
    this.formVisible = false;
    this.cdr.detectChanges();
  
    setTimeout(() => {
      this.formVisible = true;
      this.isLoading = false;
      this.cdr.markForCheck();
    }, 0);
  }

  onSubmit(payload: any) {
    if(!this.data?.confirmCall) return
    this.data.confirmCall(payload);
    
    this.dialogRef?.close(payload);
  }

  onCancel() {
    this.closed.emit();
    this.dialogRef?.close();
  }

  onSubmitClick() {

    
    
    if (this.selectedTab === 'signaletique') {
      this.selectTab('identification');
    
    } else if (this.selectedTab === 'identification') {
      this.selectTab('professionnelle');
    } else if (this.selectedTab === 'professionnelle') {
      this.selectTab('banques');
    } else if (this.selectedTab === 'banques') {
      this.selectTab('files');
    } else if (this.selectedTab === 'files') {
      this.onSubmit(this.myData);
    }

    
  }
  
  onNext(payload: any) {
    console.log('Next payload:', payload);
    console.log('Current tab before next:', this.selectedTab);

    this.myData = { ...this.myData, ...payload };
    console.log('Accumulated myData:', this.myData);
    console.log('Account type id:', this.myData.type_account_id);
    console.log('Account type:', this.accountType);
    console.log('Selected account:', this.selectedAccount);
    if(this.myData.type_account_id){

      this.selectedAccount = this.accountType.find((account: any) => account?.type_account.id === +this.myData.type_account_id);
      this.accountPiece = this.selectedAccount?.type_pieces || [];

      console.log('Selected account based on account_type_id:', this.selectedAccount);
      console.log('Account pieces for selected account:', this.accountPiece);

      
    }
    // Vous pouvez ajouter une logique ici pour gérer les données du formulaire avant de passer à l'onglet suivant
    if (this.selectedTab === 'signaletique') {
      this.selectTab('identification');
      this.filesList = this.selectedAccount?.type_pieces   || [];
    } else if (this.selectedTab === 'identification') {
      this.selectTab('professionnelle');
    } else if (this.selectedTab === 'professionnelle') {
      this.selectTab('banques');
    } else if (this.selectedTab === 'banques') {
      this.filesList = this.accountPiece || [];

      console.log('Files list:', this.filesList); console.log('Selected account:', this.selectedAccount);
      this.selectTab('files');
    } else if (this.selectedTab === 'files') {
      // Ajouter les fichiers au myData avant de soumettre
      this.myData.files = this.filesToAdd.map(f => ({
        name: f.name,
        file: f.file
      }));
      this.myData.agent_id = this.user?.agent?.id;
      this.onSubmit(this.myData);
    }

    

  
  }



  getTabClasses(tab: 'signaletique' | 'identification' | 'professionnelle' | 'banques' | 'files') {
    const base = 'flex cursor-pointer items-center flex-shrink-0 px-5 py-3 space-x-2 border-b dark:border-gray-600 transition-colors duration-150';
    const active = 'text-primary border-primary border-b-2 bg-primary/10 rounded-t-lg';
    const inactive = 'text-gray-600 hover:bg-primary-light/10';
    return `${base} ${this.selectedTab === tab ? active : inactive}`;
  }
}