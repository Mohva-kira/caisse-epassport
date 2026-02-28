import { userFields } from './../../constants/fields';
import { formatDate } from './../../utils/indes';
import { ChangeDetectorRef, Component, EventEmitter, Inject, Input, Output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AllFieldsFormComponent } from '../form-dialog/form-dialog.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroPlus, heroXMark } from '@ng-icons/heroicons/outline';
import { heroCheck } from '@ng-icons/heroicons/outline';
import { heroCheckCircle } from '@ng-icons/heroicons/outline';
import { heroReceiptRefund } from '@ng-icons/heroicons/outline';
import { RecapitulatifModal } from '../recapitulatif-modal/recapitulatif-modal';
import { AuthModal } from '../auth-modal/auth-modal';
import { ForgotPasswordModal } from '../forgot-password-modal/forgot-password-modal';
import { ModalSkeleton } from '../modal-skeleton/modal-skeleton';
import { apiurl } from '../../constants/fields';
import { firstValueFrom } from 'rxjs';
import { OperationServices } from '../../services/operation-services';
import { ToastService } from '../toast-component/toats-service';
import { EpassportService } from '../../pages/epassport/epassport-service';
import { currentUser } from '../../constants/state';
@Component({
  selector: 'app-tabs-modal',
  imports: [AllFieldsFormComponent,
    CommonModule,
    FormsModule,
    MatButtonModule,
    NgIconComponent,
    RecapitulatifModal,
    AuthModal,
    ForgotPasswordModal,
    ModalSkeleton,
  ],
  providers: [
    provideIcons({
      heroPlus,
      heroCheck,
      heroCheckCircle,
      heroReceiptRefund,
      heroXMark,
    }),
  ],
  templateUrl: './tabs-modal.html',
  styleUrl: './tabs-modal.css',
})
export class TabsModal {
  @Input() data: any;
  
  @Output() next = new EventEmitter<void>();
  step = 0;
  formStep = 0;
  Math = Math; // Exposer Math pour l'utilisation dans le template
  fields: any[] = [];
  tabs: any[] = [];
  tabStep: number = 0;
  clientAccount: any;
  currentDate: Date = new Date();
  amount: number = 0;
  authErrorMessage: string = '';
  showForgotPasswordModal: boolean = false;
  isLoading: boolean = false;
  currentTab: number = 0;
  myTabStep: number = 0;
  formattedDate: string = '';

  donwloadedReceipt: any
  isDownloading: boolean = true;
  apiUrl : any = apiurl
  filename: string = '';
  operationData: any = null;
  myReceipt: any = null;
  formTabs: any[] = [];
  pathname: string = window.location.pathname;
  user: any = currentUser();
  paymentReference: string = '';
  isWaitingForPaymentReference: boolean = false;
  isConfirmingPayment: boolean = false;
  paymentReferenceError: string = '';
  completedSteps: Set<number> = new Set();
  constructor(@Inject(MAT_DIALOG_DATA) public dialogData: any, 
  private epassport: EpassportService,
  private cdr: ChangeDetectorRef, private dialogRef: MatDialogRef<TabsModal>, private operationService: OperationServices, private toastService: ToastService) {

  }
  ngOnInit() {
    console.log('tabs modal data', this.dialogData);
    
    this.step = this.dialogData?.step || 0;
    this.tabStep = this.dialogData?.tabStep || 0;
    this.fields = this.dialogData?.fields || [];
    this.tabs = this.dialogData?.tabs || [];
    this.clientAccount = this.dialogData?.clientAccount || null;
    this.amount = this.dialogData?.distributeurs?.amount || 0;
    this.data = this.dialogData ? { ...this.dialogData } : null;
    this.isLoading = this.dialogData?.isLoading || false;
    this.filename = this.dialogData?.filename || '';
    this.formTabs = this.dialogData?.formTabs || [];
    this.formStep = this.dialogData?.formStep || 0;
    
    // Initialiser les étapes complétées selon l'étape actuelle
    this.updateCompletedSteps();
    
    // Si on est en mode édition, préparer les données selon l'onglet actif
    if (this.dialogData?.action === 'edit') {
      // Pour le premier onglet (Comptes - formStep === 0), utiliser les données du compte
      if (this.formStep === 0 && this.dialogData?.accountData) {
        this.data.distributeurs = { ...this.dialogData.accountData };
      }
      // Pour le deuxième onglet (Agents - formStep === 1), utiliser les données de l'agent
      else if (this.formStep === 1 && this.dialogData?.distributeurs) {
        this.data.distributeurs = { ...this.dialogData.distributeurs };
      }
    }
    
    this.cdr.detectChanges();
    this.cdr.markForCheck();
    
    console.log('tabs modal data', this.tabs);
    console.log('tabs modal data', this.tabStep);
    console.log('formStep:', this.formStep);
    console.log('distributeurs data for form:', this.data?.distributeurs);
    console.log('showForgotPasswordModal:', this.showForgotPasswordModal);
  }

  nextStep() {
    // Marquer l'étape actuelle comme complétée avant de passer à la suivante
    this.completedSteps.add(this.tabStep);
    this.updateCompletedSteps();
    this.myTabStep++
    this.data.onNextCall(this.data);
    this.dialogRef.close();
    this.cdr.detectChanges();
    this.cdr.markForCheck();
  }

  updateCompletedSteps() {
    // Marquer toutes les étapes précédentes comme complétées
    for (let i = 0; i < this.tabStep; i++) {
      this.completedSteps.add(i);
    }
    // Marquer aussi l'étape actuelle si on vient de la compléter
    if (this.tabStep >= 0) {
      this.completedSteps.add(this.tabStep);
    }
  }

  isStepCompleted(step: number): boolean {
    return this.completedSteps.has(step);
  }

  canNavigateToStep(step: number): boolean {
    // On peut naviguer vers une étape si elle est complétée ou si c'est l'étape suivante
    return this.isStepCompleted(step) || step === this.tabStep + 1 || step === this.tabStep;
  }

  navigateToStep(step: number) {
    if (this.canNavigateToStep(step)) {
      this.tabStep = step;
      this.updateCompletedSteps();
      this.cdr.detectChanges();
    }
  }


  generateRecu(res: any) {
    this.toastService.show('Génération du reçu en cours...', 'info',5000);
    this.operationService.generate_receipt(res).subscribe({
      next: (resReceipt) => {
        console.log('Reçu généré:', resReceipt);
        this.myReceipt = resReceipt?.data;

        this.filename = this.myReceipt?.fileName || '';
        
        Promise.resolve().then(() => {
          this.tabStep++;
          
          this.step = 0;
          this.isLoading = false;
          this.cdr.detectChanges();
          this.cdr.markForCheck();
        });


        
        

        
        this.cdr.detectChanges();
        this.cdr.markForCheck();
        // this.operationService.download_receipt(resReceipt?.data?.filename).subscribe({
        //   next: (blob: any) => {
        //     console.log('Téléchargement du reçu:', blob);
        //     const url = window.URL.createObjectURL(blob);
        //     const a = document.createElement('a');
        //     a.href = url;
        //     a.download = `recu_depot_${res?.data?.filename || 'operation'}.pdf`;
        //     document.body.appendChild(a);
        //     a.click();
        //     document.body.removeChild(a);
        //     window.URL.revokeObjectURL(url);
        //   },
        //   error: (errDownload) => {
        //     console.error('Erreur lors du téléchargement du reçu:', errDownload?.message);
        //   },
        // });
      },
      error: (errReceipt) => {
        console.error('Erreur lors de la génération du reçu:', errReceipt?.message);

        this.toastService.show('Erreur lors de la génération du reçu: ' + errReceipt?.message, 'error');
        // this.generateRecu(res);
        this.toastService.show('Erreur lors de la génération du reçu: ' + errReceipt?.message, 'error',5000);
        
      },
    });
  }

  

  async validerCode(event: any) {
    console.log('valider code', event);
    console.log('distributeurs', this.data.distributeurs);
    
    if (!this.data?.confirmCall) {
      console.error('confirmCall method is not available');
      return;
    }
  
    this.isLoading = true;
    this.cdr.detectChanges();
    this.cdr.markForCheck();
    
    try {
      // Convertir l'Observable en Promise avec firstValueFrom
      const response = await firstValueFrom(
        this.data.confirmCall(event, this.data.distributeurs)
      );
      
      console.log('operation response', response);
      this.operationData = response || null;
      this.myReceipt = this.operationData?.data;

      this.filename = this.myReceipt?.fileName || '';
      console.log('pathname', this.pathname);
      if(!this.pathname.includes('epassport')){
        this.generateRecu(this.operationData);
        this.isLoading = false;
        this.amount = this.operationData?.amount || 0;
        this.cdr.detectChanges();
        this.cdr.markForCheck();
        return;
      } else{
        // Pour epassport, marquer l'étape de confirmation comme complétée
        this.completedSteps.add(2); // tabStep 2 = confirmation
        // Rediriger vers l'étape Reçu avec demande de référence de paiement
        this.isLoading = false;
        this.tabStep = 3; // Aller directement à l'étape Reçu
        this.isWaitingForPaymentReference = true; // Activer l'affichage du formulaire de référence
        this.paymentReference = ''; // Réinitialiser la référence
        this.paymentReferenceError = ''; // Réinitialiser les erreurs
        this.step = 0;
        this.updateCompletedSteps();
        this.cdr.detectChanges();
        this.cdr.markForCheck();
        
        return;

      }
    
   

      
      // Reporter les modifications d'état après le cycle de détection
      
      
    } catch (error: any) {
      console.error('Erreur lors de la validation du code:', error);
      
      this.isLoading = false;
      this.authErrorMessage = error?.error?.message || error?.message || 'Une erreur est survenue lors de la validation du code.';
      
      this.cdr.detectChanges();
      this.cdr.markForCheck();
    }
  }

  onForgotPassword() {
    console.log('forgot password');
    this.data.distributeurs.onForgotPasswordCall(this.data.distributeurs);
    this.showForgotPasswordModal = true;
    this.dialogRef.close();
    this.cdr.detectChanges();
    this.cdr.markForCheck();
  }
  onPasswordResetRequest(agentCode: string) {
    console.log('password reset request', agentCode);
    this.data.distributeurs.onPasswordResetRequestCall(agentCode, this.data.distributeurs);
    this.showForgotPasswordModal = false;
    this.dialogRef.close();
    this.cdr.detectChanges();
    this.cdr.markForCheck();
  }

  confirmPaymentWithReference() {
    // Validation de la référence
    if (!this.paymentReference || this.paymentReference.trim() === '') {
      this.paymentReferenceError = 'Veuillez saisir la référence de paiement';
      this.cdr.detectChanges();
      return;
    }

    // Vérifier que operationData contient le code du voucher
    if (!this.operationData || !this.operationData.code) {
      this.paymentReferenceError = 'Données du voucher introuvables';
      this.cdr.detectChanges();
      return;
    }

    this.isConfirmingPayment = true;
    this.paymentReferenceError = '';
    this.cdr.detectChanges();

    // Appeler le service pour confirmer et imprimer le voucher
    this.epassport.confirm_and_print_epassport_voucher({
      voucher_code: this.operationData.code,
      agent_id: this.user?.agent?.id,
      payment_reference: this.paymentReference.trim()
    }).subscribe({
      next: (res) => {
        console.log('Voucher epassport confirmé et imprimé:', res.data);
        this.isConfirmingPayment = false;
        this.isWaitingForPaymentReference = false;
        
        // Mettre à jour operationData avec les nouvelles données
        if (res.data) {
          this.operationData = {
            ...this.operationData,
            ...res.data,
            payment_reference: this.paymentReference.trim(),
            status: 'CONFIRMED'
          };
          this.filename = res.data?.filename || '';
        }

        // Marquer l'étape de reçu comme complétée
        this.completedSteps.add(3); // tabStep 3 = reçu

        // Afficher le message de succès
        this.toastService.show('Voucher confirmé et imprimé avec succès !', 'success');
        
        // Ouvrir le reçu dans un nouvel onglet si disponible
        if (res.data?.filename && res.data?.folder) {
          window.open(this.apiUrl + 'gestion/download/' + res.data.folder + '/' + res.data.filename, '_blank');
        } else if (res.data?.filename) {
          // Fallback si pas de folder
          window.open(this.apiUrl + 'gestion/download/' + res.data.filename, '_blank');
        }
        
        this.cdr.detectChanges();
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.isConfirmingPayment = false;
        console.error('Erreur lors de la confirmation et de l\'impression:', err);
        const errorMessage = err?.error?.message || err?.message || 'Une erreur est survenue lors de la confirmation';
        this.paymentReferenceError = errorMessage;
        this.toastService.show('Erreur : ' + errorMessage, 'error');
        this.cdr.detectChanges();
        this.cdr.markForCheck();
      }
    });
  }

  close() {
    // Réinitialiser les steppers avant de fermer
    this.step = 0;
    this.formStep = 0;
    this.tabStep = 0;
    this.myTabStep = 0;
    // Réinitialiser les propriétés de référence de paiement
    this.paymentReference = '';
    this.isWaitingForPaymentReference = false;
    this.isConfirmingPayment = false;
    this.paymentReferenceError = '';
    // Réinitialiser les étapes complétées
    this.completedSteps.clear();
    this.dialogRef.close();
  }

  // Fonction pour télécharger le reçu en PDF
downloadReceipt(type: string) {
  this.isDownloading = true;
  if(this.filename === ''){
    console.error('Le nom de fichier est vide.');
    this.isDownloading = false;
    return;
  }
  this.prepareReceiptForSharing( type);
  window.open(this.apiUrl +  'download/receipt/' + this.filename , '_blank');window.open(this.apiUrl +  'download/receipt/' + this.filename , '_blank');

  // Télécharger le reçu via le service
  // this.operationService.download_receipt(this.filename).subscribe({
  //   next: (response: any) => {
  //     const blob = new Blob([response], { type: 'application/pdf' });
  //     const url = window.URL.createObjectURL(blob);

  //     // Télécharger le fichier
  //     const a = document.createElement('a');
  //     a.href = url;
  //     a.download = `reçu_${this.data.id}.pdf`;
  //     document.body.appendChild(a);
  //     a.click();
  //     window.URL.revokeObjectURL(url);
  //     document.body.removeChild(a);

  //     // Préparer le fichier pour l'envoi par email ou WhatsApp
    
  //     this.isDownloading = false;
  //     console.log('Reçu téléchargé en PDF via le service');
  //   },
  //   error: (error: any) => {
  //     this.isDownloading = false;
  //     console.error('Erreur lors du téléchargement du reçu :', error);
  //   }
  // });
}

// Préparer le reçu pour l'envoi par email ou WhatsApp
prepareReceiptForSharing(type: string) {
  // Convertir le Blob en base64 pour l'envoi par email ou WhatsApp
  


    // Envoi par email
   if(type === 'email') this.sendReceiptByEmail();

    // Partage sur WhatsApp
    if(type === 'whatsapp') this.shareReceiptOnWhatsApp();
  
  
}

// Fonction pour envoyer le reçu par email
sendReceiptByEmail() {
  const email = 'example@example.com'; // Adresse email de destination

  const imageUrl = this.apiUrl + 'download/receipt/' + this.filename; // Remplacez par l'URL de votre API d'upload
  const subject = encodeURIComponent('Votre reçu d\'Agence Banking');
  const body = encodeURIComponent(`Bonjour cher ${this.data.client},  veuillez trouver ci-joint votre reçu de type ${this.data.type} effectué le ${this.format(this.data.createdAt)} : ${imageUrl}, Agency Banking, merci pour votre confiance !`);
  const mailtoLink = `mailto:${email}?subject=${subject}&body=${body}`;
  window.open(mailtoLink, '_blank');
  console.log('Reçu prêt à être envoyé par email');
}

// Fonction pour partager le reçu sur WhatsApp
shareReceiptOnWhatsApp() {
  // Convertir le base64 en Blob

      const imageUrl =  this.apiUrl +  'download/receipt/' + this.filename; // Remplacez par l'URL de votre API d'upload
      // Construire le message WhatsApp avec le lien de l’image
      const whatsappNumber = this.data.phone;
      const message = encodeURIComponent(` Bonjour cher ${this.data.client},  veuillez trouver ci-joint votre reçu de type ${this.data.type} effectué le ${this.format(this.data.createdAt)} : ${imageUrl}, Agency Banking, merci pour votre confiance !`);
      const whatsappLink = `https://wa.me/${whatsappNumber ? whatsappNumber: '0707070714'}?text=${message}`;
      console.log('WhatsApp Link:', whatsappLink);
      window.open(whatsappLink, '_blank');


      console.log('Reçu partagé avec image via WhatsApp');
  
}

format(date: any){
  return formatDate(new Date(date));
}


}
