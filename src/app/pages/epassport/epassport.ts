
import { ChangeDetectorRef, Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { OperationServices } from '../../services/operation-services';
import { DepotServices } from '../depot/depot-services';
import { ClientService } from '../../services/client-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { currentService, currentUser } from '../../constants/state';
import { apiurl, epassportFields, epassportFields2, epassportFields3, isAdmin, retraitFields } from '../../constants/fields';
import { Direction } from '@angular/cdk/bidi';
import { VoucherService } from '../../services/voucher-service';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { CommonModule, DatePipe } from '@angular/common';
import { Error } from '../../components/error/error';
import { Skeleton } from '../../components/skeleton/skeleton';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { AdminTable } from '../../components/admin-table/admin-table';
import { ServiceServicesList } from '../services/service-services-list';
import { OperationDetail } from '../../components/operation-detail/operation-detail';
import { DetailEpassport } from '../../components/detail-epassport/detail-epassport';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { ionArrowUpRightBoxOutline, ionRefreshOutline, ionSearchOutline, ionEye } from '@ng-icons/ionicons';
import { resetFilter } from '../../utils/indes';
import { exportData, generateReceipt } from '../../utils/indes';
import { isTokenExpiredPayload } from '../../auth-guard';
import { EpassportService } from './epassport-service';
import { TabsModal } from '../../components/tabs-modal/tabs-modal';
import { Observable, throwError, firstValueFrom } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { PaymentReferenceModal } from '../../components/payment-reference-modal/payment-reference-modal';
import { ActivateModal } from '../../components/activate-modal/activate-modal';
import { CancelVoucherConfirmationModal } from '../../components/cancel-voucher-confirmation-modal/cancel-voucher-confirmation-modal';
import { AdminCancelConfirmationModal } from '../../components/admin-cancel-confirmation-modal/admin-cancel-confirmation-modal';

@Component({
  selector: 'app-epassport',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    DatePipe,
    Error,
    Skeleton,
    CommonModule,
    ModalSkeleton,
    AdminTable,
    NgIconComponent,
  ],
    providers: provideIcons({ionRefreshOutline, ionSearchOutline, ionArrowUpRightBoxOutline}),
  templateUrl: './epassport.html',
  styleUrl: './epassport.css',
})
export class Epassport {
  constructor(private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private operationService: OperationServices,
    private depotService: DepotServices,
    private services_service: ServiceServicesList,
    private toastService: ToastService,
    private epassport: EpassportService,
    private route: ActivatedRoute,
    private router: Router
  ) {}
  fields: any = epassportFields;
  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = 'Le dépôt a été effectué avec succès.';
  clientAccount: any = null;
  amount: number = 0;
  user : any = currentUser()
  authCode: number = 0;
  isLoading: boolean = true;
  services :  any = currentService()
  isAdmin: boolean = isAdmin
columns: TableColumn[] = [
  
  { key: 'createdAt', label: 'Date de création', sortable: true, format: 'date' },
  { key: 'beneficiary_firstname', label: 'Client', sortable: true },
  { key: 'param_agent.price', label: 'Montant', sortable: true, format: 'currency',  },
  { key: 'param_agent.type_voucher.name', label: 'Type voucher', sortable: true },
  { key: 'param_agent.type_passport.name', label: 'Type passport', sortable: true },
  { key: 'createdAt', label: 'Date d\'expiration', sortable: true, format: 'date' },

  { key: 'status', label: 'Statut', sortable: true}
];


filters: TableFilter[] = [
  // { key: 'reference', type: 'text', label: 'Type' },
  // { key: 'montant', type: 'text', label: 'Type' },
  // { key: 'Date', label: 'Récepteur', type: 'date' },
];

pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
fetchPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };


actions: TableAction[] = [
  { id: 'voir', label: 'Voir', icon: 'view' },
  { id: 'imprimer', label: 'Imprimer', icon: 'print' },
  { id: 'regenerer', label: 'Regénérer', icon: 'regenerate' },
  { id: 'cancel', label: 'Annuler', icon: 'heroXMark' },
  // { id: 'suppr', label: 'Suppr', icon: 'delete', confirm: true }
];

get adminActions(): TableAction[] {
  if (this.isAdmin) {
    // Pour l'admin, exclure 'cancel' et inclure 'confirm-cancel'
    return this.actions.filter(a => a.id !== 'cancel').concat([
      { id: 'confirm-cancel', label: 'Confirmer l\'annulation', icon: 'heroCheckCircle' }
    ]);
  }
  return this.actions;
}

get pendingVoucherIdsSet(): Set<number> {
  const ids = new Set<number>();
  this.pendingCancellationVouchers.forEach(v => {
    // Essayer différentes structures de données possibles
    const id = v.voucher?.id || v.voucher_id || v.id || v.voucher?.voucher_id;
    if (id != null && id !== undefined) {
      // Convertir en nombre pour être sûr
      const numId = Number(id);
      if (!isNaN(numId)) {
        ids.add(numId);
      }
    }
  });
  console.log('Pending voucher IDs:', Array.from(ids));
  return ids;
}
isError: boolean = false;
errorMessage: string = '';
pageSize=10;
// Données mock

isConfirming: boolean = false;
apiUrl: string = apiurl;

  data = [
  
  ];
  
  isModalLoading: boolean = false;
  isModalError: boolean = false;
  operationData: any = null;
  isExporting = false;
  myService: any = null;
  start_date: any ;
  end_date: any
  myReceipt: any = null;
  demandeur: any = null;  
  beneficiaires: any = null
  is_for_beneficiaire: boolean = false;
  currentDate: Date = new Date();
  recapData: any = null;
  epassportVoucher: any = null;
  reference: string | null = null;
  filterAmount: number = 0;
  pendingCancellationCount: number = 0;
  pendingCancellationVouchers: any[] = [];
  showPendingOnly: boolean = false;
  
  // Sauvegarde des données entre étapes
  stepData: any = {
    step0: null, // Données du demandeur (étape 0)
    step1: null, // Données bénéficiaires (étape 1)
    step2: null, // Données information bénéficiaire (étape 2)
  };

  Tabs: any = [
    {
      label: 'Demande de passport',
      value: 'demande',
      icon: 'heroUser',
      step: 0,
    },
    {
      label: 'Bénéficiaires',
      value: 'beneficiaires',
      icon: 'heroUser',
      step: 1,
    },
    {
      label: 'Validation',
      value: 'validation',
      icon: 'heroCheck',
      step: 2,
    },
    {
      label: 'Confirmation',
      value: 'confirmation',
      icon: 'heroCheckCircle',
      step: 3,
    },
    {
      label: 'Reçu',
      value: 'receipt',
      icon: 'heroCheckCircle',
      step: 4, 
    },
  ];

  tabs: any[] = [
    { label: 'Form', value: 'form', icon: 'hero-plus', step: 0 },
    { label: 'recapitulatif', value: 'recapitulatif', icon: 'hero-check', step: 1 },
    { label: 'Confirmation', value: 'confirmation', icon: 'hero-check-circle', step: 2 },
    { label: 'Reçu', value: 'receipt', icon: 'hero-receipt-refund', step: 3 },
  ];
  formStep: number = 0;
  formTabs: any[] = [
    { label: 'Demande de passport', value: 'demande', icon: 'hero-user', step: 0 },
    { label: 'Bénéficiaires', value: 'beneficiaires', icon: 'hero-user', step: 1 },
    { label: 'Information bénéficiaire', value: 'information_beneficiaire', icon: 'hero-check', step: 2 },

  ];

  params: any = null;
  getParams() {
    this.epassport.get_params_by_agent(this.user?.agent?.id ?? null).subscribe({
      next: (response) => {
        this.params = response.data;
        console.log('Params récupérés avec succès:', this.params);
      },
    });
  }
  
  loadData() {
    console.log('Loading data..., services', this.services);
    this.isLoading = true;

    this.getParams();
  
    this.epassport.get_vouchers_by_page({ page: this.fetchPagination.page, size: this.fetchPagination.pageSize, agent_id: this.user?.agent?.id ?? null }).subscribe({
      next: (response) => {
        console.log('Vouchers récupérés avec succès:', response);
        let vouchers = response.data.items || [];
        
        // Appliquer le filtre si showPendingOnly est activé
        if (this.showPendingOnly && this.isAdmin && this.pendingCancellationVouchers.length > 0) {
          const pendingIds = new Set(
            this.pendingCancellationVouchers.map(v => 
              v.voucher?.id || v.voucher_id || v.id || v.voucher?.voucher_id
            ).filter(id => id != null)
          );
          vouchers = vouchers.filter((v: any) => pendingIds.has(v.id));
        }
        
        this.data = vouchers;
        this.pagination.total = this.showPendingOnly ? vouchers.length : (response.data?.length || vouchers.length);
        this.isLoading = false;
        this.isError = false;
        if (this.isAdmin) {
          this.loadPendingCancellationCount();
        }
        this.cdr.detectChanges();
      },
    });
    this.cdr.detectChanges();
  }

  
  updateRecord(updatedRecord: any) {
  
  }
  ngOnInit() {
    console.log('Current user:', this.user);
    
    // Vérifier les query params pour le filtrage automatique
    const statusParam = this.route.snapshot.queryParams['status'];
    if (statusParam === 'WAITING' && this.isAdmin) {
      // Activer le filtre pour les vouchers en attente
      this.showPendingOnly = true;
      // Charger d'abord les vouchers en attente pour pouvoir filtrer
      this.loadPendingCancellationCount(() => {
        this.loadData();
      });
    } else {
      this.loadData();
      this.loadPendingCancellationCount();
    }
  }

  loadPendingCancellationCount(callback?: () => void) {
    if (this.isAdmin) {
      this.epassport.get_vouchers_to_cancel({ page: 0, size: 10 }).subscribe({
        next: (response) => {
          // Stocker la liste complète des vouchers en attente
          const vouchers = response.data?.items || (Array.isArray(response.data) ? response.data : []);
          this.pendingCancellationVouchers = vouchers;
          
          // Calculer le nombre total
          this.pendingCancellationCount = response.data?.meta?.totalItems || vouchers.length;
          this.cdr.detectChanges();
          
          // Exécuter le callback si fourni
          if (callback) {
            callback();
          }
        },
        error: (err) => {
          console.error('Erreur lors du chargement du nombre de vouchers en attente:', err);
          this.pendingCancellationCount = 0;
          this.pendingCancellationVouchers = [];
          if (callback) {
            callback();
          }
        }
      });
    } else if (callback) {
      callback();
    }
  }


  openDialog(action: 'add' | 'edit', data?: any) {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(TabsModal, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: data,
        clientAccount: this.clientAccount,
        action,
        type: 'frais',
        step: this.step,
        tabs: this.tabs,
        formTabs: this.formTabs,
        formStep: this.formStep,
        tabStep: data?.step ? data.step : 0,
        fields: this.fields,
        filename: this.myReceipt?.filename || null,
        onNextCall: this.formNext.bind(this),
        onPreviousCall: this.formPrevious.bind(this),
        onFunctionCall: console.log('Fonction call', this),
        confirmCall: this.validerCode.bind(this),
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      // Toujours réinitialiser les steppers lors de la fermeture
      if(this.step === 6){
        this.step = 0;
        this.formStep = 0;
      }

      this.cdr.detectChanges();
      this.cdr.markForCheck();
      
      if (result && action === 'add') {
        this.loadData();
      } else {
        this.loadData();
      }
    });
  }

  onReferenceChange(event: any) {
    this.reference = event.target.value;
  }
  onAmountChange(event: any) {
    this.filterAmount = event.target.value;
  }


  addNew(data?: any) {
    this.openDialog('add', data);
  }


  onPageChange(event: { page: number; pageSize: number }) {
    console.log('Page changed:', event);
    this.fetchPagination.page = event.page - 1;
    this.fetchPagination.pageSize = event.pageSize;
    this.loadData();
  }

  formPrevious(data?: any) {
    console.log('formPrevious called with data:', data);
    console.log('Current step:', this.step, 'Current formStep:', this.formStep);
    
    // Sauvegarder les données de l'étape actuelle
    if (data) {
      if (this.step === 0 || this.formStep === 0) {
        this.stepData.step0 = data;
      } else if (this.step === 1 || this.formStep === 1) {
        this.stepData.step1 = data;
      } else if (this.step === 2 || this.formStep === 2) {
        this.stepData.step2 = data;
      }
    }
    
    // Décrémenter les steps
    const previousStep = Math.max(this.step - 1, 0);
    const previousFormStep = Math.max(this.formStep - 1, 0);
    
    // Gérer les cas spéciaux où step saute des valeurs
    if (this.step === 3 && previousStep === 2) {
      // Si on était à l'étape 3 (bénéficiaires), revenir à l'étape 1 (choix bénéficiaire)
      this.step = 1;
      this.formStep = 1;
    } else if (this.step === 4 && previousStep === 3) {
      // Si on était à l'étape 4 (choix bénéficiaire), revenir à l'étape 1
      this.step = 1;
      this.formStep = 1;
    } else if (this.step === 5 && previousStep === 4) {
      // Si on était à l'étape 5 (info bénéficiaire), revenir à l'étape 4
      this.step = 4;
      this.formStep = 2;
    } else if (this.step === 6 && previousStep === 5) {
      // Si on était à l'étape 6 (récapitulatif), revenir à l'étape précédente selon le contexte
      if (this.is_for_beneficiaire) {
        this.step = 5;
        this.formStep = 2;
      } else {
        this.step = 4;
        this.formStep = 1;
      }
    } else if (this.step === 7 && previousStep === 6) {
      // Si on était à l'étape 7 (confirmation), revenir au récapitulatif
      this.step = 6;
      this.formStep = 1;
    } else {
      this.step = previousStep;
      this.formStep = previousFormStep;
    }
    
    // Restaurer les champs appropriés
    if (this.step === 0 || this.formStep === 0) {
      this.fields = epassportFields;
    } else if (this.step === 1 || this.formStep === 1) {
      this.fields = epassportFields2;
    } else if (this.step === 2 || this.formStep === 2) {
      this.fields = epassportFields3;
    }
    
    // Fermer le dialog actuel
    this.dialog.closeAll();
    
    // Préparer les données pour l'étape précédente
    let previousData = null;
    if (this.step === 0 || this.formStep === 0) {
      previousData = this.stepData.step0 || this.demandeur;
      this.fields = epassportFields;
    } else if (this.step === 1 || this.formStep === 1) {
      previousData = this.stepData.step1 || { is_for_beneficiaire: this.is_for_beneficiaire ? 'true' : 'false' };
      this.fields = epassportFields2;
    } else if (this.step === 2 || this.formStep === 2) {
      previousData = this.stepData.step2 || this.beneficiaires;
      this.fields = epassportFields3;
    }
    
    // Rouvrir le dialog précédent avec les données sauvegardées
    setTimeout(() => {
      const cleanData: any = {
        step: this.step,
        formStep: this.formStep,
        ...(previousData && typeof previousData === 'object' ? previousData : {}),
        demandeur: this.demandeur,
        beneficiaires: this.beneficiaires,
        amount: +this.amount,
        typeOperation: 'Paiement E-passport',
      };
      
      this.openDialog('add', cleanData);
      this.cdr.detectChanges();
    }, 100);
  }

  
  // Méthodes de transition d'étape
  handleStep0ToStep1(data: any) {
    // Validation : vérifier que tous les champs requis sont remplis
    if (!this.validateStep0(data)) {
      return;
    }
    
    // Sauvegarder les données
    this.demandeur = data;
    this.stepData.step0 = data;
    
    // Calculer le montant selon le type de voucher
    if (this.demandeur.type_voucher === 'U') {
      this.amount = 90000;
    } else {
      this.amount = 45000;
    }
    
    // Passer à l'étape suivante du formulaire
    // Rester dans le formulaire (step = 0) car on n'est pas encore au récapitulatif
    this.step = 0;
    this.formStep++;
    this.fields = epassportFields2;
    
    // Fermer et rouvrir le dialog
    this.dialog.closeAll();
    setTimeout(() => {
      const cleanData: any = {
        step: 0,
        formStep: this.formStep,
        is_for_beneficiaire: this.stepData.step1?.is_for_beneficiaire || null,
        demandeur: this.demandeur,
        amount: +this.amount,
        typeOperation: 'Paiement E-passport',
      };
      this.openDialog('add', cleanData);
      this.cdr.detectChanges();
    }, 100);
  }

  handleStep1ToStep2(data: any) {
    // Validation : vérifier que is_for_beneficiaire est défini
    if (!this.validateStep1(data)) {
      return;
    }
    
    // Sauvegarder les données
    this.stepData.step1 = data;
    this.is_for_beneficiaire = data.is_for_beneficiaire === 'true';
    
    this.dialog.closeAll();
    
    if (this.is_for_beneficiaire) {
      // Si c'est pour un bénéficiaire, aller à l'étape information bénéficiaire
      // Rester dans le formulaire (step = 0) car on n'est pas encore au récapitulatif
      this.step = 0;
      this.formStep = 2;
      this.fields = epassportFields3;
      
      setTimeout(() => {
        const cleanData: any = {
          step: 0,
          formStep: 2,
          demandeur: this.demandeur,
          beneficiaires: this.stepData.step2 || null,
          amount: +this.amount,
          typeOperation: 'Paiement E-passport',
        };
        this.openDialog('add', cleanData);
        this.cdr.detectChanges();
      }, 100);
    } else {
      // Si ce n'est pas pour un bénéficiaire, pré-remplir avec les données du demandeur
      this.beneficiaires = {
        beneficiary_lastname: this.demandeur?.requerent_lastname || '',
        beneficiary_firstname: this.demandeur?.requerent_firstname || '',
        beneficiary_phone: this.demandeur?.requerent_phone || '',
      };
      
      // Aller directement au récapitulatif
      this.handleStepToRecap();
    }
  }

  handleStep2ToStep3(data: any) {
    // Validation : vérifier que tous les champs bénéficiaire sont remplis
    if (!this.validateStep2(data)) {
      return;
    }
    
    // Sauvegarder les données
    let beneficiaryData = data;
    if (data && data.beneficiaires && typeof data.beneficiaires === 'object') {
      beneficiaryData = data.beneficiaires;
    }
    
    this.beneficiaires = {
      beneficiary_lastname: beneficiaryData.beneficiary_lastname || '',
      beneficiary_firstname: beneficiaryData.beneficiary_firstname || '',
      beneficiary_phone: beneficiaryData.beneficiary_phone || '',
    };
    
    this.stepData.step2 = this.beneficiaires;
    
    // Aller au récapitulatif
    this.handleStepToRecap();
  }

  handleStepToRecap() {
    // Préparer les données du récapitulatif
    this.recapData = {
      date: this.currentDate,
      beneficiaires: this.beneficiaires,
      demandeur: this.demandeur,
      montantDepot: +this.amount,
      is_for_beneficiaire: this.is_for_beneficiaire,
      typeOperation: 'Paiement E-passport',
      frais: +this.amount * 0.02,
      montantTotal: +this.amount + +this.amount * 0.02,
    };
    
    // step 1 correspond au récapitulatif dans tabs (tabStep 1)
    // Ne pas modifier formStep car on n'est plus dans les étapes du formulaire
    this.step = 1;
    
    this.dialog.closeAll();
    setTimeout(() => {
      const cleanData: any = {
        step: 1,
        tabStep: 1, // tabStep 1 = récapitulatif
        amount: +this.amount,
        demandeur: this.demandeur,
        beneficiaires: this.beneficiaires,
        typeOperation: 'Paiement E-passport',
      };
      this.openDialog('add', cleanData);
      this.cdr.detectChanges();
    }, 100);
  }

  // Validations
  validateStep0(data: any): boolean {
    const requiredFields = ['type_voucher', 'type_passport', 'requerent_firstname', 'requerent_lastname', 'requerent_phone'];
    const missingFields = requiredFields.filter(field => !data[field] || data[field].trim() === '');
    
    if (missingFields.length > 0) {
      this.toastService.show(`Veuillez remplir tous les champs obligatoires: ${missingFields.join(', ')}`, 'error');
      return false;
    }
    
    // Validation du numéro de téléphone
    if (data.requerent_phone && !/^[0-9]{8,10}$/.test(data.requerent_phone)) {
      this.toastService.show('Le numéro de téléphone doit contenir entre 8 et 10 chiffres', 'error');
      return false;
    }
    
    return true;
  }

  validateStep1(data: any): boolean {
    console.log('data', data);
    if (!data.is_for_beneficiaire ) {
      this.toastService.show('Veuillez indiquer si c\'est pour un bénéficiaire ou non', 'error');
      return false;
    }
    return true;
  }

  validateStep2(data: any): boolean {
    let beneficiaryData = data;
    if (data && data.beneficiaires && typeof data.beneficiaires === 'object') {
      beneficiaryData = data.beneficiaires;
    }
    
    const requiredFields = ['beneficiary_firstname', 'beneficiary_lastname', 'beneficiary_phone'];
    const missingFields = requiredFields.filter(field => !beneficiaryData[field] || beneficiaryData[field].trim() === '');
    
    if (missingFields.length > 0) {
      this.toastService.show(`Veuillez remplir tous les champs bénéficiaire: ${missingFields.join(', ')}`, 'error');
      return false;
    }
    
    // Validation du numéro de téléphone
    if (beneficiaryData.beneficiary_phone && !/^[0-9]{8,10}$/.test(beneficiaryData.beneficiary_phone)) {
      this.toastService.show('Le numéro de téléphone du bénéficiaire doit contenir entre 8 et 10 chiffres', 'error');
      return false;
    }
    
    return true;
  }

formNext(data: any) {
  console.log('Data received', data);
  console.log('Current step:', this.step, 'Current formStep:', this.formStep);

  // TABS PRINCIPAUX (step/tabStep 1, 2, 3) - Vérifier d'abord pour éviter les conflits
  // step 1 = récapitulatif (tabStep 1)
  // step 2 = confirmation (tabStep 2)
  // step 3 = reçu (tabStep 3)
  
  // Si on est au récapitulatif (step === 1 ou tabStep === 1) et qu'on confirme, aller à la confirmation
  if (this.step === 1 || data?.step === 1 || data?.tabStep === 1) {
    // Passer à l'étape de confirmation (authentification)
    this.step = 2; // step 2 correspond à la confirmation dans tabs
    // Ne pas modifier formStep car on n'est plus dans les étapes du formulaire
    
    this.dialog.closeAll();
    setTimeout(() => {
      const cleanData: any = {
        step: 2,
        tabStep: 2, // tabStep 2 = confirmation
        amount: +this.amount,
        demandeur: this.demandeur,
        beneficiaires: this.beneficiaires,
        typeOperation: 'Paiement E-passport',
      };
      this.openDialog('add', cleanData);
      this.cdr.detectChanges();
    }, 100);
    return;
  }

  // ÉTAPES DU FORMULAIRE (formStep 0, 1, 2) - Vérifier seulement si step === 0
  // formStep 0 = Demande de passeport
  // formStep 1 = Choix bénéficiaire (oui/non)
  // formStep 2 = Information bénéficiaire (si bénéficiaire)
  
  if (this.formStep === 0 && this.step === 0) {
    // Étape 0 : Demande de passeport
    this.stepData.step0 = data;
    this.handleStep0ToStep1(data);
    return;
  }

  if (this.formStep === 1 && this.step === 0) {
    // Étape 1 : Choix bénéficiaire
    this.stepData.step1 = data;
    this.handleStep1ToStep2(data);
    return;
  }

  if (this.formStep === 2 && this.step === 0) {
    // Étape 2 : Information bénéficiaire
    this.stepData.step2 = data;
    this.handleStep2ToStep3(data);
    return;
  }

  // Déclencher manuellement la détection de changements
  this.cdr.detectChanges();
}

confirmerRetrait() {
  // Utiliser setTimeout pour éviter l'erreur

  setTimeout(() => {
    this.showModal = false;

    this.formNext({});

    this.cdr.detectChanges();
  }, 0);

  // Logique pour confirmer le dépôt
}


validerCode(e: any): Observable<any> {
  console.log('Code entré:', e);
  this.authCode = e;
  this.isModalLoading = true;
  this.showAuthModal = false;
  this.step = 0;
  this.formStep = 0;

  console.log('Params:', this.params);
  console.log('Demandeur:', this.demandeur);

  const myParams = this.params.find((param: any) => param.type_voucher.name === this.demandeur.type_voucher);

  const data = {
    agent_id: this.user?.agent.id,
    code: this.clientAccount?.code,
    ...this.demandeur,
     ...this.beneficiaires, 
    amount: +myParams.price,
  
    param_agent_id: myParams.id
  
  };

  console.log('Data to send:', data);
  return this.epassport.buy_epassport_voucher(data).pipe(
    tap((res) => {
      console.log('Voucher epassport généré:', res);
      this.toastService.show('Voucher epassport généré avec succès !', 'success');
      this.operationData = res?.data || null;
      this.operationData.type = 'Paiement epassport';
      this.operationData.phone = this.beneficiaires.beneficiary_phone || this.demandeur.phone_number;
      this.operationData.client = this.beneficiaires.beneficiary_lastname + ' ' + this.beneficiaires.beneficiary_firstname;
      this.epassportVoucher = res?.data?.voucher;
      this.isModalLoading = false;
      // this.getRecu(this.operationData);
      this.loadData();
      this.cdr.detectChanges();
    }),
    map((res) => res?.data),
    catchError((err) => {
      console.error('Erreur lors de l\'achat du voucher epassport:', err?.message);
      this.isModalLoading = false;
      this.showAuthModal = true;
      this.toastService.show('Une erreur c\'est produite ' + err?.message, 'error');
      this.cdr.detectChanges();
      return throwError(() => err);
    })
  );
}


handleRetry(){

  this.isModalError = false;
  this.isError = false;
  this.step = 0;
  this.formStep = 0;
  this.loadData();
}


handleClose(){
  this.step = 0;
  this.formStep = 0;
  this.beneficiaires = null;
  this.demandeur = null;
  this.is_for_beneficiaire = false;
  this.formStep = 0;
  this.showAuthModal = false;
  this.showModal = false;
  this.showSuccessModal = false;
  this.isError = false;
  // Réinitialiser les données sauvegardées
  this.stepData = {
    step0: null,
    step1: null,
    step2: null,
  };
  this.loadData()
}



  
 openDetail(){
     let varDirection: Direction;
     if (localStorage.getItem('isRtl') === 'true') {
       varDirection = 'rtl';
     } else {
       varDirection = 'ltr';
     }
     this.dialog.open(DetailEpassport, {
       
       width: '80vw',
       maxWidth: '100vw',
       maxHeight: '90vh',
       data: {
         operation: this.operationData
       },
       direction: varDirection,
       autoFocus: false,
     });
   }

  confirmAndPrintModal(): void {
    if(this.operationData.status === 'CONFIRMED'){
      
      this.confirmAndPrint(this.operationData.payment_reference);
      return;
    }else{
    const dialogRef = this.dialog.open(PaymentReferenceModal, {
      width: '560px',
      maxWidth: '90vw',
      data: {},
      direction: 'ltr',
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((paymentReference: string | undefined) => {
      if (paymentReference) {
          this.confirmAndPrint(paymentReference);
        }
      });
    }
  }

  confirmAndPrintModalClose(): void {
    this.dialog.closeAll();
  }
 
   confirmAndPrint(paymentReference: string): void {
    this.isConfirming = true;
    this.isModalLoading = true;
    this.cdr.detectChanges();

    if(this.isAdmin){
      this.toastService.show('Vous ne pouvez pas confirmer et imprimer un voucher en tant qu\'admin', 'error');
      this.isModalLoading = false;
      this.isConfirming = false;
      this.cdr.detectChanges();
      return;
    }

    this.epassport.confirm_and_print_epassport_voucher({
      voucher_code: this.operationData.code,
      agent_id: this.user?.agent?.id,
      payment_reference: paymentReference ?? this.operationData.payment_reference
    }).subscribe({
      next: (res) => {
        this.isConfirming = false;
        console.log('Voucher epassport confirmé et imprimé:', res.data);
        
        // Afficher le message de succès
        this.toastService.show('Voucher confirmé et imprimé avec succès !', 'success');
        
        // Ouvrir le reçu dans un nouvel onglet
        if (res.data?.filename) {
          window.open(this.apiUrl + 'gestion/download/' + res.data?.folder + '/' + res.data.filename, '_blank');
        }
        
        // Mettre à jour le statut du voucher localement
        if (this.operationData) {
          this.operationData.status = 'CONFIRMED';
        }
        this.isModalLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isConfirming = false;
        console.error('Erreur lors de la confirmation et de l\'impression:', err);
        const errorMessage = err?.error?.message || err?.message || 'Une erreur est survenue lors de la confirmation';
        this.toastService.show('Erreur : ' + errorMessage, 'error');
        this.cdr.detectChanges();
      }
    });
  }


   onAction(e: { actionId: string; row: any }) {
     console.log('Action received:', e);
     if (e.actionId === 'voir') {
       // voir
       this.operationData = e.row
       this.openDetail()
       /* supprimer */
     }
     if (e.actionId === 'imprimer') {
      // imprimer
      this.operationData = e.row
      this.confirmAndPrintModal()
      return
    }
    if (e.actionId === 'regenerer') {
      // regenerer
      this.operationData = e.row
      this.regenererVoucher()
      return
    }
    if (e.actionId === 'cancel' && !this.isAdmin) {
      // cancel
      this.operationData = e.row
      this.openCancelVoucherConfirmationModal(e.row)
      return
    }
    if (e.actionId === 'confirm-cancel' && this.isAdmin) {
      // confirm-cancel pour admin
      console.log('Confirm-cancel action triggered for admin');
      console.log('Row data:', e.row);
      this.operationData = e.row;
      console.log('Opening admin cancel confirmation modal...');
      this.openAdminCancelConfirmationModal(e.row);
      return;
    }
  }

  openCancelVoucherConfirmationModal(voucherData?: any) {
    const voucher = voucherData || this.operationData;
    
    if (!voucher) {
      console.error('Voucher data is null or undefined');
      this.toastService.show('Erreur : Données du voucher manquantes', 'error');
      return;
    }

    // Mettre à jour operationData pour les autres méthodes qui en dépendent
    this.operationData = voucher;
    this.cdr.detectChanges();

    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }

    const dialogRef = this.dialog.open(CancelVoucherConfirmationModal, {
      width: '80vw',
      maxWidth: '100vw',
      maxHeight: '90vh',
      data: {
        voucher: voucher,
        operation: voucher
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.cancelVoucher();
      }
    });
  }

  openAdminCancelConfirmationModal(voucherData?: any) {
    const voucher = voucherData || this.operationData;
    
    console.log('openAdminCancelConfirmationModal called');
    console.log('Voucher data:', voucher);
    
    if (!voucher) {
      console.error('Voucher data is null or undefined');
      this.toastService.show('Erreur : Données du voucher manquantes', 'error');
      return;
    }

    // Mettre à jour operationData pour les autres méthodes qui en dépendent
    this.operationData = voucher;
    this.cdr.detectChanges();

    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }

    try {
      const dialogRef = this.dialog.open(AdminCancelConfirmationModal, {
        width: '80vw',
        maxWidth: '100vw',
        maxHeight: '90vh',
        data: {
          voucher: voucher,
          operation: voucher
        },
        direction: varDirection,
        autoFocus: false,
      });

      console.log('Modal opened successfully');

      dialogRef.afterClosed().subscribe((confirmed: boolean) => {
        console.log('Modal closed, confirmed:', confirmed);
        if (confirmed) {
          this.confirmCancellation();
        }
      });
    } catch (error) {
      console.error('Error opening modal:', error);
      this.toastService.show('Erreur lors de l\'ouverture du modal de confirmation', 'error');
    }
  }

  cancelVoucherModal() {
    this.dialog.open(ActivateModal, {
      width: '560px',
      maxWidth: '90vw',
      data: {
        operation: this.operationData
      },
      direction: 'ltr',
      autoFocus: false,
    });
  }

  cancelVoucherModalClose() {
    this.dialog.closeAll();
  }

  cancelVoucher() {
    this.isModalLoading = true;
    this.cdr.detectChanges();
    this.epassport.voucher_to_cancel({
      voucher_id: this.operationData.id,
      agent_id: this.user?.agent?.id
    }).subscribe({
      next: (res) => {
        this.isModalLoading = false;
        this.toastService.show('Voucher annulé avec succès !', 'success');
        this.loadData();
        this.loadPendingCancellationCount();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isModalLoading = false;
        console.error('Erreur lors de l\'annulation du voucher:', err);
        const errorMessage = err?.error?.message || err?.message || 'Une erreur est survenue lors de l\'annulation';
        this.toastService.show('Erreur : ' + errorMessage, 'error');
        this.cdr.detectChanges();
      }
    });
  }

  confirmCancellation() {
    this.isModalLoading = true;
    this.cdr.detectChanges();
    
    // Trouver le voucher dans la liste des vouchers en attente pour obtenir l'ID correct
    const pendingVoucher = this.pendingCancellationVouchers.find(
      v => (v.voucher?.id || v.id || v.voucher_id) === this.operationData.id
    );

    console.log('Pending voucher confirmation:', pendingVoucher);
    
    const voucherId =  pendingVoucher?.id ;
    
    console.log('Voucher ID confirmation:', voucherId);
    
    this.epassport.voucher_to_cancel_confirm({
      user_id: this.user?.id,
      voucher_to_cancel_id: voucherId,
      status: 'CANCELED'
    }).subscribe({
      next: (res) => {
        this.isModalLoading = false;
        this.toastService.show('Annulation du voucher confirmée avec succès !', 'success');
        this.loadData();
        this.loadPendingCancellationCount();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isModalLoading = false;
        console.error('Erreur lors de la confirmation de l\'annulation du voucher:', err);
        const errorMessage = err?.error?.message || err?.message || 'Une erreur est survenue lors de la confirmation';
        this.toastService.show('Erreur : ' + errorMessage, 'error');
        this.cdr.detectChanges();
      }
    });
  }
  regenererVoucher() {
    this.isModalLoading = true;
    this.cdr.detectChanges();
    this.epassport.regenerer_epassport_voucher({
      voucher_id: this.operationData.id,
      agent_id: this.user?.agent?.id
    }).subscribe({
      next: (res) => {
        this.isModalLoading = false;

        this.toastService.show('Voucher régénéré avec succès !', 'success');
        this.loadData();
        this.loadPendingCancellationCount();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isModalLoading = false;
        console.error('Erreur lors de la régénération du voucher:', err);
        this.toastService.show('Erreur lors de la régénération du voucher : ' + err?.message, 'error');
        this.cdr.detectChanges();
      }
    });
  }


onStartDateChange(date: any) {
  console.log('Start date changed:', date);
  this.start_date = date.target.value;

}
onEndDateChange(date: any) {
  this.end_date = date.target.value;

}

async getRecu(operation: any) {
  this.isModalLoading = true;

  this.epassport.confirm_and_print_epassport_voucher({
    voucher: this.epassportVoucher,
    agent: this.user?.agent?.id
  }).subscribe({
    next: async (res) => {
      this.myReceipt = res.data;
      this.isModalLoading = false;
      this.showSuccessModal = true;
      this.isModalLoading = false;
      this.isModalError = false;
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Erreur lors de la confirmation et de l\'impression:', err);
      this.isModalLoading = false;
      this.isModalError = true;
      this.toastService.show('Erreur lors de la génération du reçu : ' + err?.message, 'error');
    },
  });
  
  // await generateReceipt({
  //   data:operation,
  //   onSuccess: (receipt) => {
  //     console.log('Reçu généré avec succès:', receipt);
  //     this.myReceipt = receipt;
  //   },
  //   onError: (error) => {
  //     console.error('Erreur lors de la génération du reçu:', error);
  //   },
  //   showModal: true,
  //   toastService: this.toastService,
  //   operationService: this.operationService,
  //   changeDetectorRef: this.cdr,
  // });


}

resetFilter() {
  this.start_date = null;
  this.end_date = null;
  this.reference = null;
  this.filterAmount = 0;
  this.showPendingOnly = false;
  this.loadData();
}

filterPendingCancellations() {
  this.showPendingOnly = true;
  this.fetchPagination.page = 0;
  this.pagination.page = 1;
  this.loadData();
}

async exportExcelClient(type: any) {
  this.isExporting = true;
  this.cdr.detectChanges();

  try {
    // Récupérer d'abord les services pour obtenir myService
    const servicesRes: any = await firstValueFrom(
      this.services_service.getServices()
    );
    
    const servicesList = servicesRes?.data || [];
    const myService = servicesList.find((service: any) => service.name === 'EPASS');
    
    if (!myService) {
      this.toastService.show("Service 'EPASS' introuvable.", 'error');
      this.isExporting = false;
      this.cdr.detectChanges();
      return;
    }

    // Construire le payload avec tous les filtres (comme dans loadData)
    const requestPayload = {
      service_id: myService?.id || 2,
      item_id: this.user?.role?.name === 'ADMIN' ? this.user?.id : this.user?.agent?.id,
      page: 0,
      size: 10000, // Grand nombre pour récupérer toutes les données
      start_date: this.start_date || null,
      end_date: this.end_date || null,
      amount: this.filterAmount > 0 ? this.filterAmount : null,
      reference: this.reference ? this.reference : null,
    };

    // Charger les opérations selon le rôle de l'utilisateur
    const operationObservable = this.user?.role?.name === 'ADMIN'
      ? this.depotService.get_operations_all(requestPayload)
      : this.depotService.get_operations_by_agent(requestPayload);

    // Attendre la réponse avec firstValueFrom pour l'export
    const res: any = await firstValueFrom(operationObservable);
    
    console.log('Données à exporter:', res);
    const dataExport: any[] = res?.data?.items || [];

    if (!dataExport.length) {
      this.toastService.show('Aucune donnée trouvée pour l\'export.', 'info');
      this.isExporting = false;
      this.cdr.detectChanges();
      return;
    }

    // Construire un tableau plat (adapter les champs souhaités)
    const exportDataArray = dataExport.map((item: any) => {
      const row: any = {};
      this.columns.forEach(col => {
        const val = this.getNested(item, col.key);
        row[col.label || col.key] = val;
      });
      return row;
    });

    const pathname = window.location.pathname;
    const filenameBase = `agency_banking_epassport_data_${pathname}_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`;

    switch (type?.value) {
      case 'excel': {
        const XLSX = await import('xlsx'); 
        const ws = XLSX.utils.json_to_sheet(exportDataArray);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Vouchers');
        XLSX.writeFile(wb, `${filenameBase}.xlsx`);
        this.toastService.show('Export Excel généré.', 'success');
        break;
      }

      case 'pdf': {
        const jsPDFModule = await import('jspdf');
        const autoTable = (await import('jspdf-autotable')).default; 
        await import('jspdf-autotable');
        const { jsPDF } = jsPDFModule as any;
        const doc = new jsPDF();
        const headers = Object.keys(exportDataArray[0]);
        const body = exportDataArray.map((row: any) => headers.map(h => (row[h] != null ? String(row[h]) : '')));
        autoTable(doc, {
          head: [headers],
          body,
          styles: { fontSize: 8 },
          margin: { top: 10 }
        });
        doc.save(`${filenameBase}.pdf`);
        this.toastService.show('Export PDF généré.', 'success');
        break;
      }

      case 'csv': {
        const Papa = await import('papaparse');
        const csv = (Papa as any).unparse(exportDataArray);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute('download', `${filenameBase}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        this.toastService.show('Export CSV généré.', 'success');
        break;
      }

      default: {
        const XLSX = await import('xlsx');
        const ws = XLSX.utils.json_to_sheet(exportDataArray);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Vouchers');
        XLSX.writeFile(wb, `${filenameBase}.xlsx`);
        this.toastService.show('Format non reconnu. Export Excel généré par défaut.', 'warning');
        break;
      }
    }
  } catch (err) {
    console.error('Erreur lors de l\'export:', err);
    this.toastService.show('Erreur lors de l\'export.', 'error');
  } finally {
    this.isExporting = false;
    this.cdr.detectChanges();
  }
}


  private getNested(obj: any, path: string) {
    if (!obj || !path) return undefined;
    return path.replace(/\[(\w+)\]/g, '.$1').split('.').reduce((o: any, k: string) => (o ? o[k] : undefined), obj);
  }

search(){
  const requestPayload = {
    service_id: this.myService?.id || 2,
    item_id: this.user?.role?.name === 'ADMIN' ? this.user?.id : this.user?.agent?.id,
    page: this.fetchPagination.page,
    size: this.fetchPagination.pageSize,
    start_date: this.start_date || null,
    end_date: this.end_date || null,
    amount: this.filterAmount > 0 ? Number(this.filterAmount) : null,
    reference: this.reference ? this.reference : null,
  };

  this.isLoading = true;
  const operationObservable = this.user?.role?.name === 'ADMIN'
    ? this.depotService.get_operations_all(requestPayload)
    : this.depotService.get_operations_by_agent(requestPayload);

  operationObservable.subscribe({
    next: (res) => {
      console.log('Operations fetched:', res);
      this.data = res?.data?.items || [];
      this.pagination.total = res?.data?.meta?.totalItems || this.data.length;
      this.fetchPagination.total = res?.data?.meta?.totalItems || this.data.length;
      this.isLoading = false;
      this.isModalLoading = false;
      this.isError = false;
      this.errorMessage = '';
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error fetching operations:', err);
      const errorMessage = err?.error?.message || err?.message || err?.toString() || "Erreur lors du chargement des opérations. Veuillez réessayer.";
      this.toastService.show(errorMessage, 'error');
      isTokenExpiredPayload(err?.error || err);
      this.isLoading = false;
      this.isError = true;
      this.errorMessage = "Erreur lors du chargement des opérations. Veuillez réessayer.";
      this.cdr.detectChanges();
    },
  });
}


}

