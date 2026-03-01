import { ChangeDetectorRef, Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { OperationServices } from '../../services/operation-services';
import { DepotServices } from '../depot/depot-services';
import { ClientService } from '../../services/client-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { currentService, currentUser } from '../../constants/state';
import { isAdmin, retraitFields } from '../../constants/fields';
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
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { ionArrowUpRightBoxOutline, ionRefreshOutline, ionSearchOutline } from '@ng-icons/ionicons';
import { resetFilter } from '../../utils/indes';
import { exportData, generateReceipt } from '../../utils/indes';
import { isTokenExpiredPayload } from '../../auth-guard';
import { TabsModal } from '../../components/tabs-modal/tabs-modal';
import { Observable, throwError, firstValueFrom } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
@Component({
  selector: 'app-retrait',
  imports: [
  
  Table,
    RecapitulatifModal, AuthModal, SuccessModal, DatePipe, Error, Skeleton, CommonModule, ModalSkeleton, AdminTable,
    NgIconComponent,
  ],
  providers: provideIcons({ionArrowUpRightBoxOutline, ionRefreshOutline, ionSearchOutline}), 
  templateUrl: './retrait.html',
  styleUrl: './retrait.css'
})
export class Retrait {

  constructor(private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private operationService: OperationServices,
    private depotService: DepotServices,
    private services_service: ServiceServicesList,
    private toastService: ToastService,
    private voucherService: VoucherService
  ) {}


    fields: any = retraitFields;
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
    // Variables pour sauvegarder les données de chaque étape
    stepData: any = {
      step0: null, // Données de l'étape 0 (voucherCode, amount)
    };
    formStep: number = 0;
    voucherData: any = null;
    formTabs: any[] = [
      
      { label: 'Vérification', value: 'verification', icon: 'hero-person', step: 0},
      
    ];
  columns: TableColumn[] = [
    { key: 'reference', label: 'Référence', sortable: true },
    { key: 'createdAt', label: 'Date de création', sortable: true, format: 'date' },
    { key: 'debit_account.alias', label: 'Client', sortable: true },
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
    // { id: 'suppr', label: 'Suppr', icon: 'delete', confirm: true }
  ];

  tabs: any[] = [
    { label: 'Form', value: 'form', icon: 'hero-plus', step: 0 },
    { label: 'recapitulatif', value: 'recapitulatif', icon: 'hero-check', step: 1 },
    { label: 'Confirmation', value: 'confirmation', icon: 'hero-check-circle', step: 2 },
    { label: 'Reçu', value: 'receipt', icon: 'hero-receipt-refund', step: 3 },
  ];
  isError: boolean = false;
  errorMessage: string = '';
  pageSize=10;
  // Données mock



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
          const myService = servicesList.find((service: any) => service.name === 'RET');
          this.myService = myService;
          if (!myService) {
            console.error('Service "RETRAIT" introuvable.');
            this.toastService.show("Service 'RETRAIT' introuvable. Le nom du service à changer", 'error');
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
          onFunctionCall: this.formNext.bind(this),
          confirmCall: this.validerCode.bind(this),
          checkAliasCall: this.checkVoucher.bind(this),
          onPreviousCall: (currentData?: any) => {
            // Sauvegarder les données de l'étape actuelle
            if (currentData) {
              if (this.step === 0) {
                this.stepData.step0 = currentData;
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

        if(this.step > 4) {
          this.step = 0;
          this.formStep = 0;
          this.voucherData = null;
          this.clientAccount = null;
          this.amount = 0;
          this.amount = 0;
          this.cdr.detectChanges();
          this.cdr.markForCheck();
        }
        
        
        if (result && action === 'add') {
          this.loadData();
        }
      });
    }

    checkVoucher(voucherCode: string, callback?: (data: any) => void): any {
      if (!voucherCode || voucherCode.trim().length < 3) {
        return; // Ne pas vérifier si le code est trop court
      }
      
      const trimmedCode = voucherCode.trim();
      console.log('Checking voucher code:', trimmedCode);
      
      // Appeler le service avec le code du voucher et retourner l'Observable
      return this.voucherService.get_voucher_infos(trimmedCode).subscribe({
        next: (res) => {
          console.log('Voucher info:', res);
          if(res?.data) {
            this.voucherData = res?.data;
            // Mettre à jour le clientAccount avec les données du voucher
            this.clientAccount = res?.data;
            // Ne pas mettre à jour automatiquement le montant - laisser l'utilisateur le saisir
            
            // Appeler le callback si fourni pour stocker les données du voucher dans le formulaire
            if (callback) {
              callback(res?.data);
            }
            
            this.toastService.show('Voucher valide', 'success');
          } else {
            this.voucherData = null;
            this.clientAccount = null;
            this.toastService.show('Voucher invalide ou expiré.', 'error');
            
            // Appeler le callback avec null pour indiquer une erreur
            if (callback) {
              callback(null);
            }
          }
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.log('Error checking voucher code:', err);
          this.voucherData = null;
          this.clientAccount = null;
          const errorMessage = err?.error?.message || err?.message || 'Erreur lors de la vérification du voucher';
          this.toastService.show('Erreur : ' + errorMessage, 'error');
          
          // Appeler le callback avec null pour indiquer une erreur
          if (callback) {
            callback(null);
          }
          
          this.cdr.detectChanges();
        }
      });
    }


    addNew() {
      // Réinitialiser les données sauvegardées
      this.stepData = {
        step0: null,
      };
      this.step = 0;
      this.formStep = 0;
      this.openDialog('add');
    }
  

    
  formNext(data: any) {
    console.log('Data received', data);
    console.log('current step', this.step);
    console.log('current form step', this.formStep);
    
    // Validation du montant : si un voucher existe, vérifier que le montant correspond
    if (this.voucherData && this.voucherData.amount && data?.amount) {
      const voucherAmount = parseFloat(this.voucherData.amount);
      const enteredAmount = parseFloat(data.amount);
      
      if (!isNaN(voucherAmount) && !isNaN(enteredAmount) && voucherAmount !== enteredAmount) {
        // Montant ne correspond pas, empêcher le passage à l'étape suivante
        this.toastService.show('Le montant saisi ne correspond pas au montant du voucher. Veuillez corriger le montant.', 'error');
        return; // Ne pas continuer
      }
    }
    
    // Incrémenter formStep et step
    this.formStep++;
    this.step++;

    // Sauvegarder les données de l'étape actuelle avant de passer à la suivante
    if (this.step === 0) {
      this.stepData.step0 = { ...data };
    }

    if(data.amount) {
      this.amount = data.amount;
    }

    console.log('next form step', this.formStep);
    console.log('next step', this.step);

    if (this.step === 1) {
      console.log('Fetching voucher info');

      if(!data?.voucherCode) {
        console.log('Voucher invalide ou expiré:', data?.voucherCode);
        this.toastService.show('Voucher invalide ou expiré.', 'error');
        this.step--;
        this.formStep--;
        return;
      }
      ;
      
      // this.voucherService.get_voucher_infos(data?.voucherCode).subscribe({
      //   next: (res) => {
      //     console.log('Voucher info:', res);
      //     this.clientAccount = res?.data || null;

      //     data.step = 1;
      //     // Fermer le dialog actuel et rouvrir avec l'étape suivante
      //     this.dialog.closeAll();
      //     this.step = this.step + 2;
   

      //   },
      //   error: (err) => {
      //     console.log('error', err);
      //     this.step--;
      //     this.formStep--;
      //     this.isModalLoading = false;
      //     this.isLoading = false;
      //     this.cdr.markForCheck();
      //     this.cdr.detectChanges();
      //     this.toastService.show(
      //       "Erreur lors de la récupération des informations du voucher." + (err?.message || 'Erreur réseau'),
      //       'error'
      //     );
      //   },
      // });
    }

    if(this.step === 3) {
      this.dialog.closeAll();
      data.step = 1;
   
   
      data.amount = +this.amount;
      this.openDialog('add', data);
    
      this.isModalLoading = false;
      this.cdr.detectChanges(); // Forcer la détection des changements
    }
    
    if(this.step === 4) {
      this.dialog.closeAll();
      data.step = 2;
      data.amount = +this.amount;
      this.openDialog('add', data);
      // this.step++;
      this.isModalLoading = false;
      this.cdr.detectChanges(); // Forcer la détection des changements
    }
  

    // Déclencher manuellement la détection de changements
    this.cdr.detectChanges();
  }



  validerCode(e: any): Observable<any> {
    console.log('Code entré:', e);
    this.authCode = e;
    this.isModalLoading = true;

    const data = {
      agent_id: this.user?.agent.id,
      code: this.clientAccount?.code,
      amount: +this.amount,
      expiry: this.clientAccount?.expiry,
      username: this.user?.username,
      password: this.authCode
    };

    return this.voucherService.consume_voucher(data).pipe(
      tap((res) => {
        console.log('Retrait réussi:', res);
        this.toastService.show('Retrait effectué avec succès !', 'success');
        this.operationData = res?.data || null;
        this.operationData.type = 'Rétrait';
        this.getRecu(this.operationData);
        this.loadData();
        this.cdr.detectChanges();
      }),
      map((res) => res?.data),
      catchError((err) => {
        console.error('Erreur lors du retrait:', err);
        this.isModalLoading = false;
        
        // Extraire le message d'erreur approprié depuis la réponse de l'API
        // L'API peut retourner l'erreur dans err.error.message ou err.message
        const errorMessage = err?.error?.message || err?.message || 'Une erreur est survenue lors de la validation du code secret.';
        
        // Ne pas afficher "Signature invalide" si ce n'est pas vraiment une erreur de signature
        // Vérifier si le message contient des indications d'erreur de signature
        const isSignatureError = errorMessage.toLowerCase().includes('signature') || 
                                  errorMessage.toLowerCase().includes('code secret') ||
                                  errorMessage.toLowerCase().includes('password') ||
                                  errorMessage.toLowerCase().includes('mot de passe');
        
        // Afficher le message d'erreur approprié
        if (isSignatureError) {
          this.toastService.show(errorMessage, 'error');
        } else {
          // Pour les autres erreurs, afficher un message générique ou le message de l'API
          this.toastService.show(errorMessage, 'error');
        }
        
        this.cdr.detectChanges();
        return throwError(() => err);
      })
    );
  }
  handleRetry(){
    this.isModalError = false;
    this.isError = false;
    this.step = 0;
    this.loadData();
  }


  handleClose(){
    this.step = 0;
    this.formStep = 0;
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
           type: 'retrait'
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

  async getRecu(operation: any) {
    await generateReceipt({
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

    this.showSuccessModal = true;
    this.isModalLoading = false;
    this.isModalError = false;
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
  async exportExcelClient(type: any) {
    this.isExporting = true;
    this.cdr.detectChanges();
  
    try {
      // Récupérer d'abord les services pour obtenir myService
      const servicesRes: any = await firstValueFrom(
        this.services_service.getServices()
      );
      
      const servicesList = servicesRes?.data || [];
      const myService = servicesList.find((service: any) => service.name === 'RET');
      
      if (!myService) {
        this.toastService.show("Service 'RET' introuvable.", 'error');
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
      const filenameBase = `agency_banking_retrait_data_${pathname}_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`;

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
