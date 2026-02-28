import { ChangeDetectorRef, Component, Inject, Input } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { formatDate } from '../../utils/indes';

@Component({
  selector: 'app-operation-detail',
  imports: [],
templateUrl: './operation-detail.html',
  styleUrl: './operation-detail.css'
})
export class OperationDetail {
  @Input() operationData: any;
  client : any

  constructor(@Inject(MAT_DIALOG_DATA) public data: any, private sanitizer: DomSanitizer, private cdr: ChangeDetectorRef, private dialog: MatDialog) {
    console.log('Données injectées dans le dialogue:', data);
    this.operationData = data;
    this.client = data.type === 'depot' ? this.operationData?.operation?.credit_account : this.operationData?.operation?.debit_account;

    console.log('Données de l\'opération reçues:', this.operationData);
       console.log('Données du client extraites:', this.client);
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
    this.cdr.markForCheck();
    console.info('Données de l\'opération après affichage de la vue:', this.operationData);
 

    
  }

  formatDate(dateString: string): string {
    console.log('Formatage de la date:', dateString);
    let myDate = new Date(dateString);
    return formatDate(myDate);
  }



  closeOperationDetail() {
    const dialogRef = this.dialog.getDialogById('operationDetailDialog');
    this.dialog.closeAll();
  }

}


