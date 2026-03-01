import { ChangeDetectorRef, Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { FactureService } from './facture-service';
import { currentService, currentUser } from '../../constants/state';
import { depotFields, facturesField, isAdmin } from '../../constants/fields';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { OperationServices } from '../../services/operation-services';
import { DepotServices } from '../depot/depot-services';
import { ClientService } from '../../services/client-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { Direction } from '@angular/cdk/bidi';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { ForgotPasswordModal } from '../../components/forgot-password-modal/forgot-password-modal';
import { LoginService } from '../../components/login/login-service';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { CommonModule, DatePipe } from '@angular/common';
import { FaturierList } from '../../components/faturier-list/faturier-list';
import { Error } from '../../components/error/error';
import { Skeleton } from '../../components/skeleton/skeleton';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { AdminTable } from '../../components/admin-table/admin-table';
import { ServiceServicesList } from '../services/service-services-list';
import { OperationDetail } from '../../components/operation-detail/operation-detail';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { ionArrowUpRightBoxOutline, ionRefreshOutline, ionSearchOutline } from '@ng-icons/ionicons';
import { generateReceipt, resetFilter } from '../../utils/indes';
import { exportData } from '../../utils/indes';
import { isTokenExpiredPayload } from '../../auth-guard';
import { TabsModal } from '../../components/tabs-modal/tabs-modal';
import { catchError, firstValueFrom, map, Observable, tap, throwError } from 'rxjs';

@Component({
  selector: 'app-factures',
  imports: [
    Table,
    RecapitulatifModal, AuthModal, ForgotPasswordModal, SuccessModal, DatePipe, Error, Skeleton, CommonModule, ModalSkeleton, AdminTable,
    NgIconComponent,
  ],
  providers: provideIcons({ionRefreshOutline, ionSearchOutline, ionArrowUpRightBoxOutline}), 
  templateUrl: './factures.html',
  styleUrl: './factures.css'
})
export class Factures {

    fields: any = facturesField;
  
    
  
    step: number = 0;
    showModal: boolean = false;
    showAuthModal: boolean = false;
    showForgotPasswordModal: boolean = false;
    authErrorMessage: string = '';
    showSuccessModal: boolean = false;
    successMessage: string = 'Le dépôt a été effectué avec succès.';
    clientAccount: any = null;
    amount: number = 0;
    user : any = currentUser()
    authCode: number = 0;
    facturier_list: any
    pathname: string = window.location.pathname.split('/').pop() || ''
    isLoading: boolean = true;
    counter_number: string = ''
    isError: boolean = false;
    errorMessage: string = '';
    isModalLoading: boolean = false;
    isModalError: boolean = false;
    operationData: any
    currentDate: Date = new Date();
    myReceipt: any
    isAdmin: boolean = isAdmin
    filtersValues: any = {};
    fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };
    formStep: number = 0;
    formTabs: any[] = [
      { label: 'Selection facturier', value: 'selection_facturier', icon: 'hero-building-office', step: 0 },
      { label: 'Information facture', value: 'information_facture', icon: 'hero-document-text', step: 1 },
    ];
  constructor(
    private factureService: FactureService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private operationService: OperationServices,
    private depotService: DepotServices,
    private clientService: ClientService,
    private toastService: ToastService,
    private services_service: ServiceServicesList,
    private loginService: LoginService
  )  {}
  columns: TableColumn[] = [
    { key: 'reference', label: 'Référence', sortable: true },
    { key: 'createdAt', label: 'Date de création', sortable: true, format: 'date' },
    { key: 'credit_account.alias', label: 'Facturier alias', sortable: true },
    { key: 'amount', label: 'Montant', sortable: true, format: 'currency',  },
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
    // { id: 'suppr', label: 'Suppr', confirm: true, icon: 'delete' }
  ];

  tabs: any[] = [
    { label: 'Form', value: 'form', icon: 'hero-plus', step: 0 },
    { label: 'recapitulatif', value: 'recapitulatif', icon: 'hero-check', step: 1 },
    { label: 'Confirmation', value: 'confirmation', icon: 'hero-check-circle', step: 2 },
    { label: 'Reçu', value: 'receipt', icon: 'hero-receipt-refund', step: 3 },
  ];

  // Données mock
  data = [
  
  ];

  facturierData: any
  pageSize= 10
    services :  any = currentService()
    isExporting = false;
    myService: any = null;
    start_date: any ;
    end_date: any
    reference: string | null = null;
    filterAmount: number = 0;
  


    onReferenceChange(event: any) {
      this.reference = event.target.value;
    }
    onAmountChange(event: any) {
      this.filterAmount = event.target.value;
    }

  async onFilterChange(filters: any) {
    console.log('Filters changed:', filters);
    this.filtersValues = { ...this.filtersValues, ...filters }; // Met à jour les valeurs de filtre
    await this.loadData();
    this.isLoading = false;
  }
  
  checkAlias(alias: string) {
    console.log('Checking alias:', alias);
  }

  ngOnInit(){
    this.loadData()
  }

  ngAfterViewInit(): void {
    // Forcer la détection des changements après l'initialisation de la vue
    setTimeout(() => {
      
      this.cdr.detectChanges();
    }, 0);
  }


  loadData() {
    console.log('Loading data..., services', this.services);
    this.isLoading = true;
  
    // Récupérer les services
    this.services_service.getServices().subscribe({
      next: (res) => {
        console.log('Services fetched:', res);
        const servicesList = res?.data || [];
        const myService = servicesList.find((service: any) => service.name === 'PAIMENT');
        this.myService = myService;
        if (!myService) {
          console.error('Service "RETRAIT" introuvable.');
          this.toastService.show("Service 'PAIEMENT' introuvable. Le nom du service à changer", 'error');
          this.isLoading = false;
          this.isError = true;
          this.errorMessage = "Service 'RETRAIT' introuvable.";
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
        this.isError = true;
        this.errorMessage = "Erreur lors du chargement des services. Veuillez réessayer.";
        this.cdr.detectChanges();
      },
    });

    this.get_faturier_list()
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
        onFunctionCall: console.log('Fonction call', this),
        confirmCall: this.validerCode.bind(this),
        checkAliasCall: this.checkAlias.bind(this),
        onForgotPasswordCall: this.onForgotPassword.bind(this),
        onPreviousCall: (currentData?: any) => {
          // Sauvegarder les données de l'étape actuelle si nécessaire
          if (currentData && this.step === 0) {
            // Données sauvegardées si nécessaire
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
              previousData = null;
              this.openFacturierDialog('add', previousData);
            } else {
              this.openDialog('add', previousData);
            }
            this.cdr.detectChanges();
          }, 100);
        },
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      // Toujours réinitialiser les steppers lors de la fermeture
      this.step = 0;
      this.formStep = 0;
      this.cdr.detectChanges();
      this.cdr.markForCheck();
      
      if (result && action === 'add') {
        this.loadData();
      }
    });
  }

  openFacturierDialog(action: 'add' | 'edit', data?: any) {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(FaturierList, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        facturierList: this.facturier_list,
        clientAccount: this.clientAccount,
        action,
        type: 'frais',
        step: this.step,
        fields: this.fields ,
        onNextCall: this.formNext.bind(this), // Passez la fonction ici
        
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      // Toujours réinitialiser les steppers lors de la fermeture
      this.step = 0;
      this.formStep = 0;
      
      if (result && action === 'add') {
        this.loadData();
      } 
    
      setTimeout(() => {
        this.cdr.detectChanges();
      }, 0);
    });

  }

  
  formNext(data: any) {
    console.log("current step", this.step);
    console.log('Data received', data);
    console.log('current form step', this.formStep);
    this.formStep++;
    this.step++;

    if(data?.event === "selected")    this.facturierData = data;

    console.log('next form step', this.formStep);
    console.log('next step', this.step);
    
    if(this.pathname === 'factures' ) {
      this.openDialog('add', data);
    }
    if(data.amount) {
      this.amount = data.amount;
    }

    if(data.counter_number) {
      this.counter_number = data.counter_number;
    }

    if (this.step === 1 && this.pathname !== 'factures') {
      console.log('Fetching account info for alias "testalias"');
    }

    if (this.step === 2 ) {
      // this.dialog.closeAll();
      // this.showModal = true;
      data.step = 1
      data.amount = +this.amount;
      this.openDialog('add', data);
      this.step++;
      this.cdr.detectChanges();
    }

    if (this.step === 3) {
      this.cdr.detectChanges();
    }

    if (this.step === 4 && this.pathname !== 'factures') {
      this.dialog.closeAll();
      // this.showModal = true;
      data.step = 1
      data.amount = +this.amount;
      this.openDialog('add', data);
      this.cdr.detectChanges();
    }

    if (this.step === 5 && this.pathname !== 'factures') {
      this.dialog.closeAll();
      // this.showAuthModal = true;
      data.step = 2
      data.amount = +this.amount;
      this.openDialog('add', data);
      this.step++;
      this.cdr.detectChanges();
    }

    // Déclencher manuellement la détection de changements
    this.cdr.detectChanges();
  }

  onPrevious() {
    if(this.step > 0) this.step--;
    if(this.step === 0) this.dialog.closeAll();
    this.cdr.detectChanges();
  }

  validerCode(e: any): Observable<any> {
    console.log('Code entré:', e);
    this.authCode = e;
    this.authErrorMessage = ''; // Réinitialiser l'erreur
    this.showAuthModal = false;
    this.isModalLoading = true;
    this.cdr.detectChanges();
    this.step = 0;
    this.formStep = 0;
    console.log('Données pour le paiement de la facture:', this.facturierData);

    const data = {
      agent_id: this.user?.agent?.id,
      facturier_id: this.facturierData?.data?.id,
      amount: +this.amount,
      counter_number: this.counter_number,
      service_facturier_id: this.facturierData?.facturier?.id,
      username: this.user?.username,
      password: e,
    };

    console.log('Données pour le paiement de la facture:', data);

    return this.factureService.pay_invoice(data).pipe(
      tap((res) => {
        console.log('Paiement réussi:', res);
        this.operationData = res?.data;
        this.operationData.type = 'Paiement Facture';
        this.getRecu(res.data);
        this.isLoading = false;
        this.isModalLoading = false;
        this.isModalError = false;
        this.errorMessage = '';
        this.isError = false;
        this.step = 0;
        this.formStep = 0;
        this.loadData();
        this.cdr.detectChanges();
      }),
      map((res) => res?.data),
      catchError((err) => {
        console.error('Erreur lors du paiement de facture:', err?.message);
        this.isModalLoading = false;
        this.showAuthModal = true;
        this.authErrorMessage = err?.error?.message || err?.message || 'Le code secret est erroné. Veuillez réessayer.';
        this.toastService.show('Une erreur c\'est produite ' + err?.message, 'error');
        this.cdr.detectChanges();
        return throwError(() => err);
      })
    );
  }


  confirmerDepot() {
    // Utiliser setTimeout pour éviter l'erreur

    setTimeout(() => {
      this.showModal = false;

     this.showAuthModal = true;
      this.cdr.detectChanges();
    }, 0);

    // Logique pour confirmer le dépôt
  }


  addNew() {
    this.openFacturierDialog('add');
  }

  
  handleRetry(){
    this.showAuthModal = false;
    this.isLoading = true;
    this.isModalError = false;
    this.isError = false;
    this.step = 0;
    this.formStep = 0;
    this.loadData();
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
          this.toastService.show('Demande envoyée avec succès. Vous recevrez un nouveau code secret.', 'success');
          this.showForgotPasswordModal = false;
          this.cdr.detectChanges();
        } else {
          this.toastService.show(res.message || 'Erreur lors de la demande', 'error');
        }
      },
      error: (err) => {
        const errorMsg = err?.error?.message || err?.message || 'Erreur lors de la demande de nouveau mot de passe';
        this.toastService.show(errorMsg, 'error');
      }
    });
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


  private markForCheck(): void {
    this.cdr.markForCheck();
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
         type: 'Paiement Facture'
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

   get_faturier_list(){
    this.factureService.getFacturiers().subscribe({
      next: (response: any) => {
        console.log('Facturier list', response);
        this.facturier_list = response.data;
        
      },
      error: (error: any) => {
        console.error('Error fetching facturier list:', error);
        this.toastService.show('Erreur lors du chargement des facturiers.', 'error');
      }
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
        const myService = servicesList.find((service: any) => service.name === 'PAIMENT');
        
        if (!myService) {
          this.toastService.show("Service 'PAIMENT' introuvable.", 'error');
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
    
        const filenameBase = `agency_banking_factures_data_${pathname}_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`;
    
        switch (type?.value) {
          case 'excel': {
            const XLSX = await import('xlsx'); 
            const ws = XLSX.utils.json_to_sheet(exportData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Vouchers');
            // writeFile déclenche téléchargement côté client
            XLSX.writeFile(wb, `${filenameBase}.xlsx`);
            this.toastService.show('Export Excel généré.', 'success');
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
          this.toastService.show('Export PDF généré.', 'success');
            break;
          }
    
          case 'csv': {
            const Papa = await import('papaparse');
            // Papa.parse -> parse, Papa.unparse -> csv string
            const csv = (Papa as any).unparse(exportData);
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
            // fallback -> excel
            const XLSX = await import('xlsx');
            const ws = XLSX.utils.json_to_sheet(exportData);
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
