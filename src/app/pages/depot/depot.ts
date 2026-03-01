import { Component } from '@angular/core';
import {
  Table,
  TableAction,
  TableColumn,
  TableFilter,
  TablePagination,
} from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { depotFields, depotFields2 } from '../../constants/fields';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';

import { ChangeDetectorRef } from '@angular/core';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { ForgotPasswordModal } from '../../components/forgot-password-modal/forgot-password-modal';
import { LoginService } from '../../components/login/login-service';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { OperationServices } from '../../services/operation-services';
import { DepotServices } from './depot-services';
import { ClientService } from '../../services/client-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { CommonModule, DatePipe } from '@angular/common';
import { currentService, currentUser } from '../../constants/state';
import { Skeleton } from '../../components/skeleton/skeleton';
import { Error } from '../../components/error/error';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { AdminTable } from '../../components/admin-table/admin-table';
import { OperationDetail } from '../../components/operation-detail/operation-detail';
import { ServiceServicesList } from '../services/service-services-list';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { ionArrowUpRightBoxOutline, ionRefreshOutline, ionSearchOutline } from '@ng-icons/ionicons';
import { catchError, firstValueFrom, map, Observable, tap, throwError } from 'rxjs';
import { isTokenExpiredPayload } from '../../auth-guard';
import { isAdmin, isMarchand, isClient, isSousMarchand } from '../../constants/fields';
import { TabsModal } from '../../components/tabs-modal/tabs-modal';


@Component({
  selector: 'app-depot',
  standalone: true,
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    ForgotPasswordModal,
    SuccessModal,
    DatePipe,
    Skeleton,
    CommonModule,
    Error,
    ModalSkeleton,
    AdminTable,
    NgIconComponent,
  ],
  providers: provideIcons({ionRefreshOutline, ionSearchOutline, ionArrowUpRightBoxOutline}),
  templateUrl: './depot.html',
  styleUrl: './depot.css',
})
export class Depot {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private operationService: OperationServices,
    private depotService: DepotServices,
    private clientService: ClientService,
    private ToastService: ToastService,
    private services_service: ServiceServicesList,
    private loginService: LoginService,
  ) {}

  fields: any = depotFields;
  currentDate: Date = new Date();
  fields2: any = depotFields2;
  isError: boolean = false;
  errorMessage: string = '';
  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showForgotPasswordModal: boolean = false;
  authErrorMessage: string = '';
  showSuccessModal: boolean = false;
  successMessage: string = 'Le dépôt a été effectué avec succès.';
  clientAccount: any = null;
  amount: number = 0;
  user: any = currentUser();
  authCode: number = 0;
  pageSize: number = 10;
  isAdmin: boolean = isAdmin
  alias: string = '';
  
  // Variables pour sau vegarder les données de chaque étape
  stepData: any = {
    step0: null, // Données de l'étape 0 (alias, amount)
    step2: null, // Données de l'étape 2 (remettant)
  };
  columns: TableColumn[] = [
    { key: isAdmin ? 'debit_account.alias' : 'reference', label: isAdmin ? 'Marchant' : 'Reference', sortable: true },
    { key: 'createdAt', label: 'Date de création', sortable: true, format: 'date' },
    { key: 'credit_account.alias', label: 'Client', sortable: true },
    { key: 'amount', label: 'Montant', sortable: true, format: 'currency' },
    { key: 'status', label: 'Statut', sortable: true },
  ];

  filters: TableFilter[] = [
    // { key: 'reference', type: 'text', label: 'Reference' },
    // { key: 'montant', type: 'text', label: 'Montant' },
    // { key: 'Date de debut', label: 'Date de debut', type: 'date' },
    // { key: 'Date de fin', label: 'Date de fin', type: 'date' },
  ];

  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };

  actions: TableAction[] = [
    { id: 'voir', label: 'Voir', icon: 'view' },
    // { id: 'suppr', label: 'Suppr', confirm: true, icon: 'delete' },
  ];

  tabs: any[] = [
    { label: 'Form', value: 'form', icon: 'hero-plus', step: 0 },
    { label: 'recapitulatif', value: 'recapitulatif', icon: 'hero-check', step: 1 },
    { label: 'Confirmation', value: 'confirmation', icon: 'hero-check-circle', step: 2 },
    { label: 'Reçu', value: 'receipt', icon: 'hero-receipt-refund', step: 3 },
  ];

  formTabs: any[] = [
    { label: 'Alias', value: 'alias', icon: 'hero-user', step: 0 },
    { label: 'Vérification', value: 'verification', icon: 'hero-person', step: 1 },

    { label: 'Montant', value: 'montant', icon: 'hero-currency-dollar', step: 4 },
    
  ];

  formStep: number = 0;

  

  // Données mock
  data = [];
    services :  any = currentService()

    operationData: any

  isLoading: boolean = true;
  isModalLoading: boolean = false;
  isModalError: boolean = false;
  isExporting = false;
  filtersValues: any = {};
  
  fetchPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };
  start_date: string | null = null;
  end_date: string | null = null;
  myService: any
  myReceipt: any
  reference: string | null = null;
  filterAmount: number = 0;


  async onFilterChange(filters: any) {
    console.log('Filters changed:', filters);
    this.filtersValues = { ...this.filtersValues, ...filters }; // Met à jour les valeurs de filtre
    await this.loadData();
    this.isLoading = false;

  }
  
  loadData() {
    console.log('Loading data..., services', this.services);
    this.isLoading = true;
  
    // Récupérer les services
    this.services_service.getServices().subscribe({
      next: (res) => {
        console.log('Services fetched:', res);
        const servicesList = res?.data || [];
        const myService = servicesList.find((service: any) => service.name === 'DEP');
        this.myService = myService;
        if (!myService) {
          console.error('Service "RETRAIT" introuvable.');
          this.ToastService.show("Service 'RETRAIT' introuvable. Le nom du service à changer", 'error');
          this.isLoading = false;
          this.isError = true;
          this.errorMessage = "Service 'RETRAIT' introuvable.";
          return;
        }
  
        // Charger les opérations selon le rôle de l'utilisateur
        const requestPayload = {
          service_id: myService?.id || 2,
          item_id: this.user?.role?.name === 'ADMIN' ? null : this.user?.agent?.id,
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
            this.isLoading = false;
            this.isModalLoading = false;
            this.isError = false;
            this.errorMessage = '';
            this.cdr.detectChanges();
          },
          error: (err) => {
            console.error('Error fetching operations:', err.message);
            this.ToastService.show(err.message || "Erreur lors du chargement des opérations. Veuillez réessayer.", 'error');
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
        this.isLoading = false;
        isTokenExpiredPayload(err);
        this.isError = true;
        this.errorMessage = "Erreur lors du chargement des services. Veuillez réessayer.";
        this.cdr.detectChanges();
      },
    });

  }

  
  refreshTable() {
    // Logique pour rafraîchir la table si nécessaire
  }

  ngOnInit() {
    console.log('Current user:', this.user);
    this.loadData();
  }

  checkAlias(alias: string) {
    console.log('Checking alias:', alias);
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
        step: this.step ,
        tabs: this.tabs,
        formTabs: this.formTabs,
        formStep: this.formStep,
        tabStep: data?.step ? data.step : 0,
        fields: this.step < 2 ? this.fields : this.fields2,
        filename: this.myReceipt?.filename || null,
        onNextCall: this.formNext.bind(this), // Passez la fonction ici
        onFunctionCall: console.log('Fonction call', this), // Passez la fonction ici
        confirmCall: this.validerCode.bind(this),
        checkAliasCall: this.checkAlias.bind(this),
        onForgotPasswordCall: this.onForgotPassword.bind(this),
        onPreviousCall: (currentData?: any) => {
          // Sauvegarder les données de l'étape actuelle
          if (currentData) {
            if (this.step === 0) {
              this.stepData.step0 = currentData;
            } else if (this.step === 2) {
              this.stepData.step2 = currentData;
            }
          }
          
          // Décrémenter le step et formStep
          const previousStep = Math.max(this.step - 1, 0);
          const previousFormStep = Math.max(this.formStep - 1, 0);
          this.step = previousStep;
          this.formStep = previousFormStep;
          
          // Fermer le dialog actuel
          this.dialog.closeAll();
          
          // Rouvrir le dialog précédent avec les données sauvegardées
          setTimeout(() => {
            let previousData = null;
            if (previousStep === 0) {
              previousData = this.stepData.step0;
            } else if (previousStep === 2) {
              previousData = this.stepData.step2;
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
    
  
  
      this.cdr.detectChanges();
      this.cdr.markForCheck();  
      
      if (result && action === 'add') {
        this.loadData();
      }

      if(result && this.step === 5){
        this.stepData = {
          step0: null,
          step2: null,
        };
        this.clientAccount = null;
        this.amount = 0;
        this.step = 0;
        this.formStep = 0;
        this.cdr.detectChanges();
        this.cdr.markForCheck();
      }
    });
  }


  addNew() {
    // Réinitialiser les données sauvegardées
    this.stepData = {
      step0: null,
      step2: null,
    };
    this.step = 0;
    this.formStep = 0;
    this.openDialog('add');
  }

  next() {
    console.log('Next page');

    if (
      this.fetchedPagination.page * this.fetchedPagination.pageSize <
      this.fetchedPagination.total
    ) {
      this.fetchedPagination.page++;
      this.loadData();
    }
  }

  prev() {
    if (this.pagination.page > 1) {
      this.pagination.page--;
      this.loadData();
    }
  }

  onReferenceChange(event: any) {
    this.reference = event.target.value;
  }
  onAmountChange(event: any) {
    this.filterAmount = event.target.value;
  }


  // Méthode pour gérer le changement de page depuis le composant table
  onPageChange(event: { page: number; pageSize: number }): void {
    // Mettre à jour la pagination (API utilise page basée sur 0)
    this.fetchedPagination.page = event.page - 1;
    this.fetchedPagination.pageSize = event.pageSize;

    // Synchroniser avec la pagination principale (UI utilise page basée sur 1)
    this.pagination.page = event.page;
    this.pagination.pageSize = event.pageSize;

    // Déclencher le nouveau fetch
    this.loadData();
  }

  formNext(data: any) {
    console.log('Data received', data);
    console.log('current step', this.step);
    console.log('current form step', this.formStep);
    this.formStep++;
    this.step++;

    // Sauvegarder les données de l'étape actuelle avant de passer à la suivante
    if (this.step === 0) {
      this.stepData.step0 = { ...data };
    } else if (this.step === 2) {
      this.stepData.step2 = { ...data };
    }
    if (data.alias) {
      this.alias = data.alias;
    }
    
    console.log('next form step', this.formStep);
    console.log('next step', this.step);
    if (data.amount) {
      this.amount = data.amount;
    }

    if (this.step === 1) {
 
      if (!this.alias) {
        console.error('Alias is missing in the data:', data);
        this.ToastService.show('Veuillez fournir un alias valide.', 'error');
        this.step--;
        return;
      }

      console.log('alias', this.alias);
      this.clientService.get_accounts_by_alias(this.alias).subscribe({
        next: (res) => {
          console.log('Client account fetched:', res);
          this.clientAccount = res?.data || null;
          this.dialog.closeAll();
          this.step = this.step + 1;
          console.log('step', this.step);
          this.cdr.detectChanges();
          this.cdr.markForCheck();
          this.openDialog('add', {});
          
        },
        error: (err) => {
          console.log('error', err);
          this.step--;
          this.isModalLoading = false;
          this.isLoading = false;
          // this.dialog.closeAll();
          this.cdr.markForCheck();
          this.cdr.detectChanges();
          this.ToastService.show(
            "Erreur lors de la récupération des informations du compte." + err?.message || 'Erreur réseau',
           'error'
          );
        },
      });
    }

    if (this.step === 2) {
      console.log('step 2');
      this.step = this.step + 2;
      console.log('step', this.step);
      this.cdr.detectChanges();
 
      // this.openDialog('add', data);
      // console.log('amount step 2', this.amount);

      console.log('step', this.step);
  
     
      
    }
   
    if (this.step === 4) {
      console.log('step 4', this.step);
      this.dialog.closeAll();
      data.step = 1
      data.amount = +this.amount;
      this.openDialog('add', data);
      this.isModalLoading = false;
      this.cdr.detectChanges(); // Forcer la détection des changements
     
    }

    if (this.step === 5) {
      // this.step++;
      data.step = 2
      data.amount = +this.amount;
      this.openDialog('add', data);
      this.isModalLoading = false;
      this.cdr.detectChanges(); // Forcer la détection des changements
    }

    // Déclencher manuellement la détection de changements
    this.cdr.detectChanges();
  }


  validerCode(e: any): Observable<any> {
    console.log('Code entré:', e);
    this.authCode = e;
    this.authErrorMessage = ''; // Réinitialiser l'erreur
    this.showAuthModal = false;
    this.step = 0;
    this.formStep = 0;
    

    this.isModalLoading = true;
    const data = {
      operation: {
        debit_account_number: this.user?.agent?.account?.account_number || 'string',
        credit_account_number: this.clientAccount?.account_number || 'string',
        amount: +this.amount,
        currency: 'XOF',
        description: 'Dépôt via agence',
        service_id: 1,
        username: this.user?.username || 'string',
        password: e,
      },
      remettant: {
        firstname: 'string',
        lastname: 'string',
        phone_number: 'string',
      },
    };

    let response = null;
   return this.depotService.make_depot(data).pipe(
    tap((res) => {
      console.log('Dépôt réussi:', res);
      this.ToastService.show('Dépôt effectué avec succès !', 'success');
  
      
      this.operationData = res?.data;
      this.operationData.type = 'Dépot';
      this.step = 0;
      this.formStep = 0;
      this.loadData();
      this.cdr.detectChanges();
    }),
    map((res) => res?.data), // Retourner seulement les données
    catchError((err) => {
      console.error('Erreur lors du dépôt:', err?.message);
      this.isModalLoading = false;
      this.showAuthModal = true;
      this.authErrorMessage = err?.error?.message || err?.message || 'Le code secret est erroné. Veuillez réessayer.';
      this.ToastService.show('Une erreur c\'est produite ' + err?.message, "error");
      this.cdr.detectChanges();
      return throwError(() => err); // Propager l'erreur
    })
  );

  }

  confirmerDepot() {
    // Utiliser setTimeout pour éviter l'erreur

    setTimeout(() => {
      this.showModal = false;

      this.formNext({});

      this.cdr.detectChanges();
    }, 0);

    // Logique pour confirmer le dépôt
  }

  handleRetry() {
    this.showAuthModal = false;
    this.isLoading = true;
    this.isModalError = false;
    
    this.isError = false;
    this.step = 0;
    this.formStep = 0;
    this.loadData();
  }

  handleClose(){
    this.step = 0;
    this.authErrorMessage = '';
    this.showAuthModal = false;
    this.showForgotPasswordModal = false;
    this.showModal = false;
    this.showSuccessModal = false;
    this.isError = false;
    this.formStep = 0;
    this.loadData()
  }

  onForgotPassword() {
    this.showAuthModal = false;
    this.showForgotPasswordModal = true;
    this.cdr.detectChanges();
  }

  onPasswordResetRequest(agentCode: string) {
    this.loginService.requestPasswordReset(agentCode).subscribe({
      next: (res) => {
        if (res.code === 200) {
          this.ToastService.show('Demande envoyée avec succès. Vous recevrez un nouveau code secret.', 'success');
          this.showForgotPasswordModal = false;
          this.cdr.detectChanges();
        } else {
          this.ToastService.show(res.message || 'Erreur lors de la demande', 'error');
        }
      },
      error: (err) => {
        const errorMsg = err?.error?.message || err?.message || 'Erreur lors de la demande de nouveau mot de passe';
        this.ToastService.show(errorMsg, 'error');
        // Passer l'erreur au modal si nécessaire
        const modal = document.querySelector('app-forgot-password-modal');
        if (modal) {
          // L'erreur sera gérée par le toast, mais on peut aussi l'afficher dans le modal
        }
      }
    });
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
        type: 'depot'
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

  private getNested(obj: any, path: string) {
    if (!obj || !path) return undefined;
    return path.replace(/\[(\w+)\]/g, '.$1').split('.').reduce((o: any, k: string) => (o ? o[k] : undefined), obj);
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
      const myService = servicesList.find((service: any) => service.name === 'DEP');
      
      if (!myService) {
        this.ToastService.show("Service 'DEP' introuvable.", 'error');
        this.isExporting = false;
        this.cdr.detectChanges();
        return;
      }

      // Construire le payload avec tous les filtres (comme dans loadData)
      const requestPayload = {
        service_id: myService?.id || 2,
        item_id: this.user?.role?.name === 'ADMIN' ? null : this.user?.agent?.id,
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
        this.ToastService.show('Aucune donnée trouvée pour l\'export.', 'info');
        this.isExporting = false;
        this.cdr.detectChanges();
        return;
      }

  
  
      // Construire un tableau plat (adapter les champs souhaités)
      const exportData = dataExport.map((item: any) => {
        const row: any = {};
        this.columns.forEach(col => {
          const val = this.getNested(item, col.key);
          row[col.label || col.key] = val;
        });
        return row;
      }
      );

      const pathname = window.location.pathname;
  
      const filenameBase = `agency_banking_depot_data_${pathname}_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`;
  
      switch (type?.value) {
        case 'excel': {
          const XLSX = await import('xlsx'); 
          const ws = XLSX.utils.json_to_sheet(exportData);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Vouchers');
          // writeFile déclenche téléchargement côté client
          XLSX.writeFile(wb, `${filenameBase}.xlsx`);
          this.ToastService.show('Export Excel généré.', 'success');
          break;
        }
  
        case 'pdf': {
          // jspdf + autotable
          const jsPDFModule = await import('jspdf'); // exports { jsPDF }
          const autoTable = (await import('jspdf-autotable')).default; 
          // jspdf-autotable extends jspdf with autoTable
          await import('jspdf-autotable');
          const { jsPDF } = jsPDFModule as any;
  
          const doc = new jsPDF();

          // Préparer les en-têtes et les lignes
          const headers = Object.keys(exportData[0]);
          const body = exportData.map((row: any) => headers.map(h => (row[h] != null ? String(row[h]) : '')));
          
  
          // @ts-ignore : autoTable ajouté par jspdf-autotable
          autoTable(doc, {
            head: [headers],
            body,
            styles: { fontSize: 8 },
            margin: { top: 10 }
          });
        // Sauvegarder le fichier PDF
        doc.save(`${filenameBase}.pdf`);
        this.ToastService.show('Export PDF généré.', 'success');
          break;
        }
  
        case 'csv': {
          const PapaModule = await import('papaparse');
          // Gérer les différents formats d'export de papaparse (default ou direct)
          const Papa = (PapaModule as any).default || PapaModule;
          const csv = Papa.unparse(exportData);
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const link = document.createElement('a');
          const url = URL.createObjectURL(blob);
          link.href = url;
          link.setAttribute('download', `${filenameBase}.csv`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
          this.ToastService.show('Export CSV généré.', 'success');
          break;
        }
  
        default: {
          // fallback -> excel
          const XLSX = await import('xlsx');
          const ws = XLSX.utils.json_to_sheet(exportData);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Vouchers');
          XLSX.writeFile(wb, `${filenameBase}.xlsx`);
          this.ToastService.show('Format non reconnu. Export Excel généré par défaut.', 'warning');
          break;
        }
      }
    } catch (err) {
      console.error('Erreur lors de l\'export:', err);
      this.ToastService.show('Erreur lors de l\'export.', 'error');
    } finally {
      this.isExporting = false;
      this.cdr.detectChanges();
    }
  }


  search(){
    const requestPayload = {
      service_id: this.myService?.id || 2,
      item_id: this.user?.role?.name === 'ADMIN' ? null : this.user?.agent?.id,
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
        this.ToastService.show(errorMessage, 'error');
        isTokenExpiredPayload(err?.error || err);
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = "Erreur lors du chargement des opérations. Veuillez réessayer.";
        this.cdr.detectChanges();
      },
    });
  }

  


  onActionAdmin(e: {actionId: string; row: any}){
    if (e.actionId === 'voir') {
      // voir
      this.operationData = e.row
      this.openDetail()
      /* supprimer */
    }
  }
}
