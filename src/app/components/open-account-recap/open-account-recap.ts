import { DatePipe } from '@angular/common';
import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-open-account-recap',
  imports: [DatePipe],
  templateUrl: './open-account-recap.html',
  styleUrl: './open-account-recap.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OpenAccountRecap {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<OpenAccountRecap>
  ) {}
  sendOpeningAccountRequest(): void {
    if(this.data.confirmCall){
      this.data.confirmCall(this.data);
    this.dialogRef.close(true);

    }
  }
  // Fermer le modal
  close(): void {
    this.dialogRef.close();
  }
}
