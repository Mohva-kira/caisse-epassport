import { ChangeDetectorRef, Component } from '@angular/core';
import {
  Table,
  TableAction,
  TableColumn,
  TableFilter,
  TablePagination,
} from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { OperationServices } from '../../services/operation-services';
import { DepotServices } from '../depot/depot-services';
import { ClientService } from '../../services/client-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { currentService, currentUser } from '../../constants/state';
import { achatCreditFields, isAdmin, retraitFields } from '../../constants/fields';
import { Direction } from '@angular/cdk/bidi';
import { VoucherService } from '../../services/voucher-service';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { CommonModule, DatePipe } from '@angular/common';
import { Error } from '../../components/error/error';
import { Skeleton } from '../../components/skeleton/skeleton';
import { AchatCreditService } from './achat-credit-service';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { AdminTable } from '../../components/admin-table/admin-table';
import { OperationDetail } from '../../components/operation-detail/operation-detail';
import { ServiceServicesList } from '../services/service-services-list';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { ionRefreshOutline, ionSearchOutline } from '@ng-icons/ionicons';
import { generateReceipt, resetFilter } from '../../utils/indes';
import { exportData } from '../../utils/indes';
import { isTokenExpiredPayload } from '../../auth-guard';


@Component({
  selector: 'app-achat-credit',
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
  providers: provideIcons({ionRefreshOutline, ionSearchOutline}), 
  templateUrl: './achat-credit.html',
  styleUrl: './achat-credit.css',
})
export class AchatCredit {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private operationService: OperationServices,
    private depotService: DepotServices,
    private achatCreditService: AchatCreditService,
    private services_service: ServiceServicesList,
    private toastService: ToastService,
    private voucherService: VoucherService
  ) {}

  fields: any = achatCreditFields;
  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = 'L\'achat de crédit a été effectué avec succès.';
  clientAccount: any = null;
  amount: number = 0;
  user: any = currentUser();
  authCode: number = 0;
  isLoading: boolean = true;
  services: any = currentService();
  phone_numer: string = '';
  isAdmin: boolean = isAdmin
  
  // Variables pour sauvegarder les données de chaque étape
  stepData: any = {
    step0: null, // Données de l'étape 0 (phone_number, amount)
  };
  columns: TableColumn[] = [
    { key: 'reference', label: 'Référence', sortable: true },
    { key: 'createdAt', label: 'Date de création', sortable: true, format: 'date' },
    { key: 'debit_account.alias', label: 'Client', sortable: true },
    { key: 'amount', label: 'Montant', sortable: true, format: 'currency' },
    { key: 'status', label: 'Statut', sortable: true },
  ];

  filters: TableFilter[] = [
    // { key: 'reference', type: 'text', label: 'Type' },
    // { key: 'montant', type: 'text', label: 'Type' },
    // { key: 'Date', label: 'Récepteur', type: 'date' },
  ];

  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  fetchPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };

  actions: TableAction[] = [
    { id: 'voir', label: 'Voir' },
    // { id: 'suppr', label: 'Suppr', confirm: true }
  ];
  isError: boolean = false;
  errorMessage: string = '';
  pageSize = 10;
  // Données mock

  data = [];

  isModalLoading: boolean = false;
  operationData: any = null;
  isExporting = false;
  myService: any = null;
  start_date: any ;
  end_date: any
  isModalError: boolean = false;
  myReceipt: any
  reference: string | null = null;
  filterAmount: number = 0;


  onReferenceChange(event: any) {
    this.reference = event.target.value;
  }
  onAmountChange(event: any) {
    this.filterAmount = event.target.value;
  }


  loadData() {
    console.log('Loading data..., services', this.services);
    this.isLoading = true;
  
    // Récupérer les services
    this.services_service.getServices().subscribe({
      next: (res) => {
        console.log('Services fetched:', res);
        const servicesList = res?.data || [];
        const myService = servicesList.find((service: any) => service.name === 'ACHAT_CREDIT');
        this.myService = myService;
        if (!myService) {
          console.error('Service "ACHAT_CREDIT" introuvable.');
          this.toastService.show("Service 'ACHAT_CREDIT' introuvable. Le nom du service à changer", 'error');
          this.isLoading = false;
          this.isError = true;
          this.errorMessage = "Service 'ACHAT_CREDIT' introuvable.";
          return;
        }
  
        // Charger les opérations selon le rôle de l'utilisateur
        const requestPayload = {
          service_id: myService?.id || 2,
          item_id: this.user?.role?.name === 'ADMIN' ? this.user?.id : this.user?.agent?.id,
          page: this.fetchPagination.page,
          size: this.fetchPagination.pageSize,
          start_date: this.start_date || null,
          end_date: this.end_date || null,
          amount: this.filterAmount > 0 ? this.filterAmount : null,
          reference: this.reference ? this.reference : null,
        };
  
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
            console.error('Error fetching operations:', err.message);
          this.toastService.show(err.message || "Erreur lors du chargement des opérations. Veuillez réessayer.", 'error');
            isTokenExpiredPayload(err);
            this.isLoading = false;
            this.isError = true;
            this.errorMessage = "Erreur lors du chargement des opérations. Veuillez réessayer.";
            this.cdr.detectChanges();
          },
        });
      },
      error: (err) => {
        console.error('Error fetching services:', err.message);
        this.toastService.show(err.message || "Erreur lors du chargement des opérations. Veuillez réessayer.", 'error');
        isTokenExpiredPayload(err);

        this.isLoading = false;
        this.isError = true;
        this.errorMessage = "Erreur lors du chargement des services. Veuillez réessayer.";
        this.cdr.detectChanges();
      },
    });
  }
  updateRecord(updatedRecord: any) {
    // const index = this.data.findIndex(item => item.refId === updatedRecord.refId);
  }
  ngOnInit() {
    console.log('Current user:', this.user);
    this.loadData();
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
        distributeurs: data,
        clientAccount: this.clientAccount,
        action,
        type: 'frais',
        step: this.step,
        fields: this.fields,
        onNextCall: this.formNext.bind(this), // Passez la fonction ici
        onFunctionCall: console.log('Fonction call', this), // Passez la fonction ici
        confirmCall: this.validerCode.bind(this),
        onPreviousCall: (currentData?: any) => {
          // Sauvegarder les données de l'étape actuelle
          if (currentData) {
            if (this.step === 0) {
              this.stepData.step0 = currentData;
            }
          }
          
          // Décrémenter le step
          const previousStep = Math.max(this.step - 1, 0);
          this.step = previousStep;
          
          // Fermer le dialog actuel
          this.dialog.closeAll();
          
          // Rouvrir le dialog précédent avec les données sauvegardées
          setTimeout(() => {
            let previousData = null;
            if (previousStep === 0) {
              previousData = this.stepData.step0;
            }
            
            this.openDialog('add', previousData);
            this.cdr.detectChanges();
          }, 100);
        },
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      // Toujours réinitialiser les données sauvegardées et les steppers lors de la fermeture
      this.stepData = {
        step0: null,
      };
      this.step = 0;
      this.clientAccount = null;
      this.amount = 0;
      this.phone_numer = '';
      
      if (result) {
        if (action === 'add') {
          this.loadData();
        } else {
          this.updateRecord(result);
        }
      }
      
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 0);
    });
  }

  addNew() {
    // Réinitialiser les données sauvegardées
    this.stepData = {
      step0: null,
    };
    this.step = 0;
    this.openDialog('add');
  }

  formNext(data: any) {
    console.log('Data received', data);

    // Sauvegarder les données de l'étape actuelle avant de passer à la suivante
    if (this.step === 0) {
      this.stepData.step0 = { ...data };
    }

    this.step++;
    console.log('current step', this.step);

    if (data.amount) {
      this.amount = data.amount;
    }

    if (data?.phone_number) {
      this.phone_numer = data?.phone_number;
    }

    if (this.step === 1) {
      console.log('Fetching account info for alias "testalias"');

      if (!data?.phone_number) {
        console.log('Numero de téléphone est obligatoire:', data?.voucherCode);
        this.toastService.show('Numero de téléphone est obligatoire.', 'error');
        return;
      }

      this.step++;
      this.cdr.detectChanges();
    }

    if (this.step === 2) {
      setTimeout(() => {
        this.dialog.closeAll();
        this.showAuthModal = true;
        this.cdr.detectChanges();
        this.step++;
      });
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

  validerCode(e: any) {
    console.log('Code entré:', e);
    this.authCode = e;
    this.showAuthModal = false;
    this.step = 0;
    this.isModalLoading = true;

    const data = {
      agent_id: this.user?.agent.id,

      amount: +this.amount,
      phone_number: this.phone_numer,
      username: this.user?.username,
      password: this.authCode,
    };

    this.achatCreditService.buy_credit(data).subscribe({
      next: (res) => {
        console.log('Dépôt réussi:', res);
        this.operationData = res?.data?.operation;
        this.operationData.type = 'Achat de credit'
        this.getRecu(res?.data?.operation);
       
        this.cdr.detectChanges();
        this.toastService.show('Achat de crédit effectué avec succès !', 'success');
        this.loadData();
        // Afficher le modal de succès
      },
      error: (err) => {
        console.error('Erreur lors du achat de credit:', err?.message);
        this.isModalLoading = false
        this.showAuthModal = true
        this.toastService.show('Une erreur c\'est produite ', err?.message || 'Erreur réseau');
        // Vous pouvez afficher un message d'erreur ici
      },
    });
  }
  handleRetry() {
    this.isModalError = false;
    this.isError = false;
    this.step = 0;
    this.loadData();
  }


  handleClose(){
    this.step = 0;

    this.showAuthModal = false;
    this.showModal = false;
    this.showSuccessModal = false;
    this.isError = false;
    this.loadData()
  }


   
    openDetail(){
        let varDirection: Direction;
        if (localStorage.getItem('isRtl') === 'true') {
          varDirection = 'rtl';
        } else {
          varDirection = 'ltr';
        }
        this.dialog.open(OperationDetail, {
          
          width: '60vw',
          maxWidth: '100vw',
          data: {
            operation: this.operationData,
            type: 'Achat de credit'
          },
          direction: varDirection,
          autoFocus: false,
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
      }

      
    async    getRecu(operation: any) {

      
        await  generateReceipt({
            data:operation,
            onSuccess: (receipt) => {
              console.log('Reçu généré avec succès:', receipt);
              this.myReceipt = receipt;
            },
            onError: (error) => {
              console.error('Erreur lors de la génération du reçu:', error);
            },
            showModal: true,
            toastService: this.toastService,
            operationService: this.operationService,
            changeDetectorRef: this.cdr,
          });

          this.cdr.detectChanges(); 
          this.showSuccessModal = true;
          this.isModalLoading = false
        }
   


        onActionAdmin(e: {actionId: string; row: any}){
          if (e.actionId === 'voir') {
            // voir
            this.operationData = e.row
            this.openDetail()
            /* supprimer */
          }
        }

    
  onStartDateChange(date: any) {
    console.log('Start date changed:', date);
    this.start_date = date.target.value;

  }
  onEndDateChange(date: any) {
    this.end_date = date.target.value;
 
  }

  resetFilter() {
    this.start_date = null;
    this.end_date = null;
    this.reference = null;
    this.filterAmount = 0;
    this.loadData();
  }

  onPageChange(event: { page: number; pageSize: number }) {
    console.log('Page changed:', event);
    this.fetchPagination.page = event.page - 1;
    this.fetchPagination.pageSize = event.pageSize;
    this.pagination.page = event.page;
    this.pagination.pageSize = event.pageSize;
    this.loadData();
  }

  async exportExcelClient(type:any) {
    this.isExporting = true;
    await exportData({
      fetchData: () =>
        this.depotService.get_operations_by_agent({
          service_id: this.myService?.id || 2,
          item_id: 1,
          page: 0,
          size: 10000,
          start_date: this.start_date || null,
          end_date: this.end_date || null,
        }),
      columns: this.columns,
      type,
      filenamePrefix: 'operations_achats_credit',
      toastService: this.toastService,
      changeDetectorRef: this.cdr,
    });

    this.isExporting = false;
  }


  search(){
    const requestPayload = {
      service_id: this.myService?.id || 2,
      item_id: this.user?.role?.name === 'ADMIN' ? null : this.user?.agent?.id,
      page: this.fetchPagination.page,
      size: this.fetchPagination.pageSize,
      start_date: this.start_date || null,
      end_date: this.end_date || null,
      amount: this.filterAmount > 0 ? this.filterAmount : null,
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
      this.isLoading = false;
      this.isModalLoading = false;
      this.isError = false;
      this.errorMessage = '';
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error fetching operations:', err.message);
      this.toastService.show(err.message || "Erreur lors du chargement des opérations. Veuillez réessayer.", 'error');
      isTokenExpiredPayload(err);
      this.isLoading = false;
      this.isError = true;
      this.errorMessage = "Erreur lors du chargement des opérations. Veuillez réessayer.";
      this.cdr.detectChanges();
    },
  });
  }



}
