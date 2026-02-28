import { CommonModule } from '@angular/common';
import { Component, Inject, Input, Output, EventEmitter, Optional } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LoginService } from '../login/login-service';

@Component({
  selector: 'app-forgot-password-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './forgot-password-modal.html',
  styleUrl: './forgot-password-modal.css'
})
export class ForgotPasswordModal {
  @Input() isOpen: boolean = false;
  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<string>();

  forgotPasswordForm: FormGroup;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';
  step: number = 1; // 1 = saisie code agent, 2 = saisie code validation
  username: string = '';

  constructor(
    private formBuilder: FormBuilder,
    private loginService: LoginService,
    @Optional() public dialogRef?: MatDialogRef<ForgotPasswordModal>,
    @Optional() @Inject(MAT_DIALOG_DATA) public data?: any
  ) {
    console.log('forgot password modal data', this.data);
    console.log('forgot password modal isOpen', this.isOpen);
    console.log('forgot password modal dialogRef', this.dialogRef);
    const initialAgentCode = this.data?.username || '';
    this.forgotPasswordForm = this.formBuilder.group({
      agentCode: [initialAgentCode, [Validators.required, Validators.minLength(3)]],
      validationCode: ['']
    });
  }

  onClose() {
    this.forgotPasswordForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
    this.step = 1;
    this.username = '';
    if (this.dialogRef) {
      this.dialogRef.close();
    } else {
      this.close.emit();
    }
  }

  onSubmit() {
    if (this.step === 1) {
      this.onSendCode();
    } else if (this.step === 2) {
      this.onValidateCode();
    }
  }

  onSendCode() {
    const agentCodeControl = this.forgotPasswordForm.get('agentCode');
    if (agentCodeControl && agentCodeControl.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';
      
      const agentCode = agentCodeControl.value;
      this.username = agentCode;
      
      // Si utilisé avec l'ancienne API (sans MatDialog), émettre l'événement
      if (!this.dialogRef) {
        this.submit.emit(agentCode);
        return;
      }
      
      // Appeler le service pour envoyer le code de validation
      this.loginService.sendValidationCode(agentCode).subscribe({
        next: (response) => {
          if (response.code === 200 || response.data) {
            this.step = 2;
            this.isLoading = false;
            // Ajouter la validation pour le champ validationCode
            this.forgotPasswordForm.get('validationCode')?.setValidators([Validators.required]);
            this.forgotPasswordForm.get('validationCode')?.updateValueAndValidity();
          } else {
            this.setError(response.message || 'Erreur lors de l\'envoi du code de validation.');
          }
        },
        error: (error) => {
          const errorMsg = error?.error?.message || error?.message || 'Erreur lors de l\'envoi du code de validation.';
          this.setError(errorMsg);
        }
      });
    } else {
      this.errorMessage = 'Veuillez saisir votre code agent.';
      this.isLoading = false;
    }
  }

  onValidateCode() {
    const validationCodeControl = this.forgotPasswordForm.get('validationCode');
    if (validationCodeControl && validationCodeControl.valid && this.username) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';
      
      const code = validationCodeControl.value;
      
      // Appeler le service pour valider le code
      this.loginService.checkValidationCode({
        username: this.username,
        code: code
      }).subscribe({
        next: (response) => {
          if (response.code === 200 || response.data) {
            this.setSuccess('Votre mot de passe est envoyé via email.');
          } else {
            this.setError(response.message || 'Erreur lors de la validation du code.');
          }
        },
        error: (error) => {
          const errorMsg = error?.error?.message || error?.message || 'Erreur lors de la validation du code.';
          this.setError(errorMsg);
        }
      });
    } else {
      this.errorMessage = 'Veuillez saisir le code de validation.';
      this.isLoading = false;
    }
  }

  resetForm() {
    this.forgotPasswordForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
    this.isLoading = false;
    this.step = 1;
    this.username = '';
  }

  setError(message: string) {
    this.errorMessage = message;
    this.isLoading = false;
  }

  setSuccess(message: string) {
    this.successMessage = message;
    this.isLoading = false;
    // Fermer automatiquement après 3 secondes
    setTimeout(() => {
      this.onClose();
    }, 3000);
  }
}

