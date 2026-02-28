import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-modal.html',
  styleUrl: './auth-modal.css'
})
export class AuthModal {
  @Input() isOpen: boolean = false;
  @Input() errorMessage: string = '';
  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<string>();
  @Output() forgotPassword = new EventEmitter<void>();

  code: string[] = ['', '', '', ''];

  onInput(event: any, index: number) {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    // Nettoyer l'input - ne garder que le dernier caractère numérique
    const numericValue = value.replace(/[^0-9]/g, '').slice(-1);
    
    // Mettre à jour le modèle
    this.code[index] = numericValue;
    
    // Mettre à jour l'input pour refléter la valeur nettoyée
    input.value = numericValue;

    // Passer au champ suivant seulement si une valeur valide a été saisie
    if (numericValue && index < 3) {
      setTimeout(() => {
        const nextInput = document.getElementById(`code-${index + 1}`) as HTMLInputElement;
        if (nextInput) {
          nextInput.focus();
          nextInput.select(); // Sélectionner le contenu pour faciliter la saisie
        }
      }, 0);
    }
  }

  onBackspace(event: KeyboardEvent, index: number) {
    if (event.key === 'Backspace') {
      // Effacer le champ actuel
      this.code[index] = '';
      
      // Si le champ était déjà vide, passer au champ précédent
      if (index > 0) {
        setTimeout(() => {
          const prevInput = document.getElementById(`code-${index - 1}`) as HTMLInputElement;
          if (prevInput) {
            prevInput.focus();
            prevInput.select();
          }
        }, 0);
      }
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    // Permettre seulement les chiffres, backspace, delete, tab et les flèches
    const allowedKeys = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight'];
    const isNumber = /^[0-9]$/.test(event.key);
    
    if (!isNumber && !allowedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }

  onPaste(event: ClipboardEvent, index: number) {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text') || '';
    const numbers = pastedData.replace(/[^0-9]/g, '').split('');
    
    // Remplir les champs à partir de l'index actuel
    for (let i = 0; i < Math.min(numbers.length, 4 - index); i++) {
      this.code[index + i] = numbers[i];
    }
    
    // Focus sur le dernier champ rempli ou le suivant
    const lastFilledIndex = Math.min(index + numbers.length - 1, 3);
    setTimeout(() => {
      const lastInput = document.getElementById(`code-${lastFilledIndex}`) as HTMLInputElement;
      if (lastInput) {
        lastInput.focus();
      }
    }, 0);
  }

  onConfirm() {
    const fullCode = this.code.join('');
    if (fullCode.length === 4) {
      this.errorMessage = ''; // Réinitialiser l'erreur
      this.confirm.emit(fullCode);
    }
  }

  onForgotPassword() {
    this.forgotPassword.emit();
  }

  resetCode() {
    this.code = ['', '', '', ''];
    this.errorMessage = '';
  }

  onClose() {
    this.close.emit();
  }
}