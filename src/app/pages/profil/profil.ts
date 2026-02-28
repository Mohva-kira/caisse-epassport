import { Component } from '@angular/core';
import { currentUser } from '../../constants/state';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { Direction } from '@angular/cdk/bidi';
import { updatePasswordFields } from '../../constants/fields';
import { ProfilService } from './profil-service';
import { ToastService } from '../../components/toast-component/toats-service';


@Component({
  selector: 'app-profil',
  imports: [CommonModule],
  templateUrl: './profil.html',
  styleUrl: './profil.css'
})
export class Profil {

  user: any = currentUser();
  fields: any[] =updatePasswordFields;
    
    
  constructor(private dialog: MatDialog, private profilService: ProfilService, private toastService: ToastService) {}

  ngOnInit() {
    console.log('Profil component initialized with user:', this.user);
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
        myData: data,
        fields: this.fields,
        action,
        type: 'frais',
        onFunctionCall: this.formSubmit.bind(this),
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
       
      
      }
    });
  }

  addNew() {
    this.openDialog('add');
  }

  formSubmit(data: any) {
    this.profilService.update_password(data).subscribe(
      (response) => {
        console.log('Password updated successfully:', response);
        this.dialog.closeAll();
        this.toastService.show('Mot de passe mis à jour avec succès', 'success');
      },
      (error) => {
        console.error('Error updating password:', error);
        this.toastService.show("Erreur lors de la mise à jour du mot de passe " +  error.message, 'error');
      }
    );
  }
}
