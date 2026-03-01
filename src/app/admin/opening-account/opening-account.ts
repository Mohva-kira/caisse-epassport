import { CompteService } from './../../pages/comptes/compte-service';
import { ChangeDetectorRef, Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';
import { accountBankingFields, accountIdentificationFields, accountPersonalFields, accountProfessionalFields, allCompteFields, essentialCompteFields, isAdmin } from '../../constants/fields';
import { ToastService } from '../../components/toast-component/toats-service';
import { AccountService } from '../../services/account-service';
import { currentService, currentUser } from '../../constants/state';
import { CommonModule, DatePipe } from '@angular/common';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';
import { OpenAccountModal } from '../../components/open-account-modal/open-account-modal';
import { Skeleton } from '../../components/skeleton/skeleton';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { AdminTable } from '../../components/admin-table/admin-table';
import { NgIconComponent } from '@ng-icons/core';
import { Error } from '../../components/error/error';
import { OperationDetail } from '../../components/operation-detail/operation-detail';
import { firstValueFrom } from 'rxjs';
import { OpenAccountSuccess } from '../../components/open-account-success/open-account-success';
import { OpenAccountRecap } from '../../components/open-account-recap/open-account-recap';
import { isTokenExpiredPayload } from '../../auth-guard';

@Component({
  selector: 'app-opening-account',
  imports: [
    Table,
    RecapitulatifModal,
    AuthModal,
    SuccessModal,
    DatePipe,
    Skeleton,
    CommonModule,
    Error,
    ModalSkeleton,
    AdminTable,
    NgIconComponent,
  ],
  templateUrl: './opening-account.html',
  styleUrl: './opening-account.css',
})
export class OpeningAccount {
  columns: TableColumn[] = [
    { key: 'nom', label: 'Nom', sortable: true },
    { key: 'prenom', label: 'Prenom', sortable: true,  },
    { key: 'createdAt', label: 'Date demande', sortable: true, format: 'date' },
    { key: 'telephone', label: 'Téléphone', sortable: true  },
    { key: 'activate', label: 'Statut', sortable: true}
  ];
  pageSize: number = 10;

  filters: TableFilter[] = [
    // { key: 'type', type: 'text', label: 'Type' },
    // { key: 'recepteur', label: 'Récepteur', type: 'text' },
  ];
  
  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  
  actions: TableAction[] = [
    { id: 'voir', label: 'Voir' },
    // { id: 'suppr', label: 'Suppr', confirm: true }
  ];

  // Données mock
  data = [
   
  ];

  fields: any = allCompteFields
  fields2: any = allCompteFields
  step: number = 0;
  isModalLoading: boolean = false;
  isLoading: boolean = false;
  isModalSuccess: boolean = false;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  isModalError: boolean = false;
  authCode: string = '';
  amount: number = 0;
  clientAccount: any = null;
  user: any = currentUser()
  
    fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };
  

  

      services :  any = currentService()
  
      operationData: any
  

    isExporting = false;
    filtersValues: any = {};
    
    fetchPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };
    start_date: string | null = null;
    end_date: string | null = null;
    myService: any
    myReceipt: any
    isError: boolean = false;
    errorMessage: string = '';
    currentDate: Date = new Date();
    selectedTab: any = 'signaletique';
    isSignaletique: boolean = false;
  isIdentification: boolean = false;
  isProfessionnelle: boolean = false;
  isBanque: boolean = false;
  formVisible = true; // force recréation du composant formulaire
  signaletiqueFields = accountIdentificationFields;
  accountType: any= null;
  countries: any = null
  isAdmin: boolean = isAdmin;
  
  constructor( private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private ToastService: ToastService,
    private AccountService: AccountService,
    private compteService : CompteService
  ) {
    
  }

  ngOnInit() {
    console.log('isLoading', this.isLoading);
    this.loadData();
  }



  handleRetry() {
    this.showAuthModal = false;
    this.isLoading = true;
    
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

  loadData() {
    this.isLoading = true;
    // Simuler le chargement des données

    this.compteService.get_account_types().subscribe({
      next: (res) => {
        console.log('Account types fetched:', res);
        this.accountType = res?.data || null;
        this.isError = false;
        this.errorMessage = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching account types:', err.message);
        this.ToastService.show(err.message || "Erreur lors du chargement des types de compte. Veuillez réessayer.", 'error');

        this.isError = true;
        this.errorMessage = "Erreur lors du chargement des types de compte. Veuillez réessayer.";
        this.cdr.detectChanges();
      },
    });


    this.compteService.get_countries().subscribe({
      
      next: (res) => {
        console.log('Countries fetched:', res);
        this.countries = res?.data || null;
        this.isError = false;
        this.errorMessage = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching countries:', err);
        this.ToastService.show(err.message || "Erreur lors du chargement des pays. Veuillez réessayer.", 'error');
          
        this.isError = true;
        this.errorMessage = "Erreur lors du chargement des pays. Veuillez réessayer.";
        this.cdr.detectChanges();
      },
    });


    this.compteService.get_account_sends(this.user?.agent?.id).subscribe({
      next: (res) => {
        console.log('Account sends fetched:', res);
        this.data = res?.data || [];
        this.pagination.total = this.data.length;
        this.isError = false;
        this.errorMessage = '';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching account sends:', err.error.message);
        this.ToastService.show(err.error.message || "Erreur lors du chargement des ouvertures de compte. Veuillez réessayer.", 'error');
        this.isLoading = false;

        this.isError = true;
        this.errorMessage = "Erreur lors du chargement des ouvertures de compte. Veuillez réessayer.";
        this.cdr.detectChanges();
      },
    });


    setTimeout(() => {

    }, 1000);
  }

  
    private mapFieldsByTab(tab: 'signaletique' | 'identification' | 'professionnelle' | 'banques'): any[] {
      const tabMap: Record<string, any[]> = {
        signaletique: essentialCompteFields,
        identification: accountIdentificationFields,
        professionnelle: accountProfessionalFields,
        banques: accountBankingFields
      };
      // clone pour déclencher OnChanges côté formulaire
      return [...(tabMap[tab] || [])];
    }
  
  selectTab(tab: 'signaletique' | 'identification' | 'professionnelle' | 'banques') {
    this.isLoading = true;
    this.selectedTab = tab;
  
    // Met à jour les flags si utilisés dans le template
    this.isSignaletique = tab === 'signaletique';
    this.isIdentification = tab === 'identification';
    this.isProfessionnelle = tab === 'professionnelle';
    this.isBanque = tab === 'banques';
  
    // Met à jour les champs et force la recréation du composant de formulaire
    this.fields = this.mapFieldsByTab(tab);
    this.formVisible = false;
    this.cdr.markForCheck();
  
    setTimeout(() => {
      this.formVisible = true;
      this.isLoading = false;
      this.cdr.markForCheck();
    }, 0);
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


  confirmerDepot() {
    // Utiliser setTimeout pour éviter l'erreur

    setTimeout(() => {
      this.showModal = false;

      this.formNext({});

      this.cdr.detectChanges();
    }, 0);

    // Logique pour confirmer le dépôt
  }




  async onFilterChange(filters: any) {
    console.log('Filters changed:', filters);
    this.filtersValues = { ...this.filtersValues, ...filters }; // Met à jour les valeurs de filtre
    await this.loadData();
    this.isLoading = false;

  }



  formNext(data: any) {
    console.log('Data received', data);

    this.step++;
    console.log('current step', this.step);


    if(data.amount) {
      this.amount = data.amount;
    }

    if(this.step === 2) {
      this.isModalLoading = true;
      this.showAuthModal = true;
    }

    if (this.step < 3) {
      console.log('Fetching account info for alias "testalias"');
      
     
      // this.clientService.get_accounts_by_alias(data?.alias).subscribe({
      //   next: (res) => {
      //     console.log('Account info:', res);
      //     this.clientAccount = res?.data || null;
      //     this.step++;
      //     this.cdr.detectChanges(); // Forcer la détection des changements
      //     this.dialog.closeAll();
      //     this.isModalLoading = false;
      //     this.openDialog('add', this.data);
      //   },
      //   error: (err) => {
      //     console.error('Error fetching account info:', err.message);
      //     this.step--;
      //     this.isModalLoading = false;
      //     this.isLoading = false;
      //     this.dialog.closeAll();
      //     this.ToastService.show("Erreur lors de la récupération des informations du compte. Veuillez vérifier l'alias et réessayer.", 'error');
      //   },
      // });
    }

  

    // Déclencher manuellement la détection de changements
    this.cdr.detectChanges();
  }


  openDialog(action: 'add' | 'edit', data?: any) {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(OpenAccountModal, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: data,
        
        action,
        type: 'frais',
        step: this.step,
        fields: [],
   
        onFunctionCall: console.log('Fonction call', this), // Passez la fonction ici
        confirmCall: this.openRecap.bind(this),
        
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadData();
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      }
    });

   
  }

  openResult(result: any){
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(OpenAccountSuccess, {
      width: '60vw',
      maxWidth: '100vw',
      data: result,
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadData();
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      }
    });

  }

  openRecap(data: any){
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(OpenAccountRecap, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        data,
        confirmCall: this.submitFormsData.bind(this),
      
      },
      direction: varDirection,
      autoFocus: false,
      
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadData();
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      }
    });
  }

  addNew() {
    this.openDialog('add');
  }

  
  submitFormsData(data: any) {
    console.log('Données de formulaire reçues:', data);
    this.isModalLoading = true;

    // data.agent_id = this.user?.agent?.id

    // Traitez les données du formulaire ici
    this.compteService.send_opening_account_request(data?.data)
      .subscribe({
        next: (res) => {
          console.log('Dépôt réussi:', res);

          this.ToastService.show('Ouvertures de compte effectué avec succès !', 'success');
          this.openResult(res?.data)
          this.isModalLoading = false;
          this.isModalError = false;
          this.step = 0;
          this.loadData();
          this.cdr.detectChanges();
          // Afficher le modal de succès
         
        },
        error: (err) => {
          console.error('Erreur lors du dépôt:', err?.message);
          this.isModalLoading = false
          this.showAuthModal = false
          this.ToastService.show('Une erreur c\'est produite ' + err?.message, "error" )
          // Vous pouvez afficher un message d'erreur ici
        },
      });
  }





  validerCode(e: any) {
    console.log('Code entré:', e);
    this.authCode = e;
    this.showAuthModal = false;
    this.step = 0;
    
    this.isModalLoading = true;
    

    const data = {}

    this.compteService.send_opening_account_request(data)
      .subscribe({
        next: (res) => {
          console.log('Dépôt réussi:', res);

          this.ToastService.show('Ouvertures de compte effectué avec succès !', 'success');
          this.showSuccessModal = true;
          this.isModalLoading = false;
          this.isModalError = false;
          this.step = 0;
          this.loadData();
          this.cdr.detectChanges();
          // Afficher le modal de succès
         
        },
        error: (err) => {
          console.error('Erreur lors du dépôt:', err?.message);
          this.isModalLoading = false
          this.showAuthModal = false
          this.ToastService.show('Une erreur c\'est produite ' + err?.message, "error" )
          // Vous pouvez afficher un message d'erreur ici
        },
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

    this.loadData();
  }

  private getNested(obj: any, path: string) {
    if (!obj || !path) return undefined;
    return path.replace(/\[(\w+)\]/g, '.$1').split('.').reduce((o: any, k: string) => (o ? o[k] : undefined), obj);
  }


  
  onActionAdmin(e: {actionId: string; row: any}){

  }

    async exportExcelClient(type: any) {
      if (!this.data || !this.data.length) {
        this.ToastService.show('Aucune donnée à exporter.', 'info');
        return;
      }
    
      this.isExporting = true;
      this.cdr.detectChanges();
    
      try {
        // Récupérer les données (on attend la réponse)
        const res: any = await firstValueFrom(
          this.AccountService.get_accounts_type({
            service_id: this.myService?.id || 2,
            item_id: this.user?.agent.id,
            page: 0,
            size: 10000, // Grand nombre pour récupérer toutes les données
            start_date: this.start_date,
            end_date: this.end_date,
          })
        );
        console.log('Données à exporter:', res);
        const dataExport: any[] = res?.data?.items || [];
    
        if (!dataExport.length) {
          this.ToastService.show('Aucune donnée trouvée pour l\'export.', 'info');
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
    this.isLoading = true;
    this.AccountService.get_agent_account_infos({
      service_id: this.myService?.id || 2,
      item_id: this.user?.agent?.id,
      page: 0,
      size: this.pageSize,
      start_date: this.start_date,
      end_date: this.end_date,
    }).subscribe({
      next: (res) => {
        console.log('Search results:', res);
        this.data = res?.data?.items || [];
        this.pagination.total = res?.data?.meta?.totalItems || this.data.length;
        this.isLoading = false;
        this.isModalLoading = false;
        this.isError = false;
        this.errorMessage = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error during search:', err.message);
        this.ToastService.show(err.message || "Erreur lors du chargement des opérations. Veuillez réessayer.", 'error');

        this.isLoading = false;
        this.isError = true;
        this.errorMessage = "Erreur lors du chargement des opérations. Veuillez réessayer.";
        this.cdr.detectChanges();
      },
    });
  }
}
