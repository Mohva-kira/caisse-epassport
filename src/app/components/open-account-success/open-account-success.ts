import { DatePipe } from '@angular/common';
import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-open-account-success',
  templateUrl: './open-account-success.html',
  imports: [DatePipe],
  styleUrls: ['./open-account-success.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OpenAccountSuccess {
  myData: any = {};
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<OpenAccountSuccess>
  ) {

    console.log('OpenAccountSuccess data:', data);
    this.myData = data;

    
  }

 
  sendOpeningAccountRequest(): void {
    if(this.data.confirmCall){
      this.data.confirmCall(this.data);
    this.dialogRef.close(true);

    }
  }

  print(){
    window.print();
  }

  // Fermer le modal
  close(): void {
    this.dialogRef.close();
  }
}