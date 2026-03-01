import { ChangeDetectorRef, Component } from '@angular/core';
import { CardChart } from '../../components/card-chart/card-chart';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { currentService, currentUser } from '../../constants/state';
import { MatDialog } from '@angular/material/dialog';
import { OperationServices } from '../../services/operation-services';
import { DepotServices } from '../depot/depot-services';
import { ClientService } from '../../services/client-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { ServiceServicesList } from '../services/service-services-list';
import { isTokenExpiredPayload } from '../../auth-guard';
import { OperationDetail } from '../../components/operation-detail/operation-detail';
import { Direction } from '@angular/cdk/bidi';
import { NgIconComponent } from '@ng-icons/core';
import { firstValueFrom } from 'rxjs';
import { Skeleton } from "../../components/skeleton/skeleton";
import { AdminTable } from "../../components/admin-table/admin-table";
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
@Component({
  selector: 'app-activity',
  imports: [
    CardChart,
    Table,
    FormsModule,
    CommonModule,
    NgIconComponent,
    Skeleton,
    AdminTable,
    ModalSkeleton,
    Skeleton,
],
  templateUrl: './activity.html',
  styleUrl: './activity.css'
})
export class Activity {

  selectedType = '';
  touchedType = false;

  get typeError(): boolean {
    return this.touchedType && !this.selectedType;
  }

  onTypeChange(val: string) {
    console.log('Type changed:', val);
    this.selectedType = val;
    this.touchedType = true;
    if (val === 'depot') {
      this.selectedOpData = this.depotData;
    } else if (val === 'retrait') {
      this.selectedOpData = this.retraitData;
    } else if (val === 'facture') {
      this.selectedOpData = this.facturesData;
    }
    else if (val === 'epassport') {
      this.selectedOpData = this.epassportData;
    }
    else if (val === 'rechargement') {
      this.selectedOpData = this.rechargementCarte;
    }
    else {
      this.selectedOpData = this.data;
    }

  }

  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private operationService: OperationServices,
    private depotService: DepotServices,
    private clientService: ClientService,
    private ToastService: ToastService,
    private services_service: ServiceServicesList,
  ) {}

  columns: TableColumn[] = [
    { key: 'reference', label: 'Reference', sortable: true },
    { key: 'createdAt', label: 'Date de création', sortable: true, format: 'date' },
    { key: 'credit_account.alias', label: 'Client', sortable: true },
    { key: 'amount', label: 'Montant', sortable: true, format: 'currency' },
    { key: 'status', label: 'Statut', sortable: true },
  ];

  filters: TableFilter[] = [
   
  ];
  
  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  
  actions: TableAction[] = [
    { id: 'voir', label: 'Voir' },
    { id: 'suppr', label: 'Suppr', confirm: true }
  ];


  isError: boolean = false;
  errorMessage: string = '';
  step: number = 0;
  showModal: boolean = false;
  showAuthModal: boolean = false;
  showSuccessModal: boolean = false;
  successMessage: string = 'Le dépôt a été effectué avec succès.';
  clientAccount: any = null;
  amount: number = 0;
  user: any = currentUser();
  authCode: number = 0;
  pageSize: number = 10;
  isLoadingSkeleton: boolean = false;
  fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };
  depotData: any
  retraitData : any
  facturesData: any
  epassportData: any
  rechargementCarte: any
  selectedOpData: any

  // Données mock
  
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
    
  // Données mock
  data = [

  ];

  async onFilterChange(filters: any) {
    console.log('Filters changed:', filters);
    this.filtersValues = { ...this.filtersValues, ...filters }; // Met à jour les valeurs de filtre
    await this.loadData();
    this.isLoading = false;

  }

  onReferenceChange(event: any) {
    this.reference = event.target.value;
  }
  onAmountChange(event: any) {
    this.filterAmount = event.target.value;
  }


  ngOnInit() {
    console.log('Current user:', this.user);
    this.loadData();
  }

  loadData() {
    console.log('Loading data..., services', this.services);
    this.isLoading = true;
  
    // Récupérer les services
    this.services_service.getServices().subscribe({
      next: (res) => {
        console.log('Services fetched:', res);
    
  
        // Charger les opérations selon le rôle de l'utilisateur
        const requestPayload = {
          service_id: null,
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

            this.depotData = res?.data?.items?.filter((item: any) => item.service?.name === 'DEP');
            this.selectedOpData = this.depotData;
            this.retraitData = res?.data?.items?.filter((item: any) => item.service?.name === 'RET');
            this.facturesData = res?.data?.items?.filter((item: any) => item.service?.name === 'PAIMENT');
            this.epassportData = res?.data?.items?.filter((item: any) => item.service?.name === 'EPASS');
            this.rechargementCarte = res?.data?.items?.filter((item: any) => item.service?.name === 'RECHARGE_CARTE');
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
        type: this.operationData?.service?.description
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

  
  onPageChange(event: { page: number; pageSize: number }) {
    console.log('Page changed:', event);
    this.fetchPagination.page = event.page - 1;
    this.fetchPagination.pageSize = event.pageSize;
    this.pagination.page = event.page;
    this.pagination.pageSize = event.pageSize;
    this.loadData();
  }



   onStartDateChange(date: any) {
    console.log('Start date changed:', date);
    this.start_date = date.target.value;

  }
  onEndDateChange(date: any) {
    this.end_date = date.target.value;
 
  }
  search(){
    this.isLoading = true;
    this.depotService.get_operations_by_agent({
      service_id: null,
      item_id: this.user?.agent?.id,
      page: 0,
      size: this.pageSize,
      start_date: this.start_date,
      end_date: this.end_date,
      amount: this.filterAmount > 0 ? this.filterAmount : null,
      reference: this.reference ? this.reference : null,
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

  private getNested(obj: any, path: string) {
    if (!obj || !path) return undefined;
    return path.replace(/\[(\w+)\]/g, '.$1').split('.').reduce((o: any, k: string) => (o ? o[k] : undefined), obj);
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
        this.depotService.get_operations_by_agent({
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



  resetFilter() {
    this.start_date = null;
    this.end_date = null;
    this.loadData();
  }

  onActionAdmin(e: {actionId: string; row: any}){

  }
}
