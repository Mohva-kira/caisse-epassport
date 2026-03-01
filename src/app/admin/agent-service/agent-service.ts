import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminTable } from '../../components/admin-table/admin-table';
import { RecapitulatifModal } from '../../components/recapitulatif-modal/recapitulatif-modal';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { MatDialog } from '@angular/material/dialog';
import { OperationServices } from '../../services/operation-services';
import { DepotServices } from '../../pages/depot/depot-services';
import { ClientService } from '../../services/client-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { ServiceServicesList } from '../../pages/services/service-services-list';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { TablePagination, TableFilter, TableAction, TableColumn } from '../../components/table/table';
import { currentService, currentUser } from '../../constants/state';
import { accountFields, agenceFields, agentFields, paramAgentFields } from '../../constants/fields';
import { Direction } from '@angular/cdk/bidi';
import { isTokenExpiredPayload } from '../../auth-guard';
import { Skeleton } from '../../components/skeleton/skeleton';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { SuccessModal } from '../../components/success-modal/success-modal';
import { AuthModal } from '../../components/auth-modal/auth-modal';
import { Error } from '../../components/error/error';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroCheckCircle, heroTrash, heroXCircle } from '@ng-icons/heroicons/outline';
import { Confirm } from '../../components/confirm/confirm';
import { AgentDetail } from '../agent-detail/agent-detail';
import { TabsModal } from '../../components/tabs-modal/tabs-modal';
import { TypePassportService } from '../type-passport/type-passport-service';
import { TypeVoucherService } from '../type-voucher/type-voucher-service';
import { ParamAgentService } from './param-agent-service';
import { AgentsService } from '../../pages/agents/agents-service';

@Component({
  selector: 'app-agent-service',
  imports: [CommonModule, AdminTable, RecapitulatifModal, Skeleton, ModalSkeleton, AuthModal, SuccessModal, Error, NgIconComponent, Confirm],
  providers: [provideIcons({ heroTrash, heroCheckCircle, heroXCircle })],
  templateUrl: './agent-service.html',
  styleUrl: './agent-service.css',
})
export class AgentService {
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private operationService: OperationServices,
    private depotService: DepotServices,
    private clientService: ClientService,
    private ToastService: ToastService,
    private services_service: ServiceServicesList,
    private passportService: TypePassportService,
    private paramAgentService: ParamAgentService,
    private typeVoucherService: TypeVoucherService,
    private agentService: AgentsService,
  ) {}

  showModal = false;
  showConfirm: boolean = false;

  // Données pour le graphique en camembert
  chartData = [
    { label: 'Bouke', value: 356138, percentage: 40 },
    { label: 'Koumassi', value: 267103, percentage: 30 },
    { label: 'Abidjan', value: 178069, percentage: 20 },
    
  ];

  chartColors = [
    '#FF6B35', // Orange pour Orange Money
    '#4F46E5', // Bleu pour Wave
    '#10B981', // Vert pour Free Money
    '#F59E0B'  // Jaune pour Wari
  ];

  // Configuration des colonnes pour le tableau
  columns: any[] = [
   
    {
      key: 'agent.firstname',
      label: 'Agent',
      type: 'text',
      sortable: true
    },
    {
      key: 'type_voucher.name',
      label: 'Type de voucher',
      type: 'text',
      sortable: true
    },

     
    {
      key: 'type_passport.name',
      label: 'Type de passeport',
      type: 'text',
      
      sortable: true
    },
    {
      key: 'price',
      label: 'Prix',
      type: 'number',
      sortable: true
    },
    
    {
      key: 'activate',
      label: 'Statut',
      type: 'activate',
      sortable: true
    }
  ];

  // Données du tableau
  data = [
    
  ];

  filters: TableFilter[] = [
    { key: 'search', label: 'Recherche', type: 'text', placeholder: 'Rechercher...' }
  ];
  pagination = { page: 1, pageSize: 10, total: 0 };
  actions: TableAction[] = [
    // { id: 'view', label: 'Voir', icon: 'heroEye', color: 'primary' as const },
    { id: 'edit', label: 'Modifier', icon: 'edit', color: 'primary' as const },
    { id: 'delete', label: 'Supprimer', icon: 'delete', color: 'warn' as const, confirm: true }
  ];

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
  fields : any = paramAgentFields;
  step: number = 0;
  showAuthModal: boolean = false;
  authCode: number = 0;
  user: any = currentUser();
  clientAccount: any = null;
  amount: number = 0;
  isError: boolean = false;
  errorMessage: string = '';
  showSuccessModal: boolean = false;
  successMessage: string = 'L\'agent a été créé avec succès.';
  currentDate: Date = new Date();
  direction: Direction = 'ltr';
  fields2: any = agentFields;
  agentData: any = null;
  accountData: any = null;
  pageSize: number = 10;
  zoneName: any = null;
  zoneLongitude: any = null;
  zoneLatitude: any = null;
  isZoneLoading: boolean = false;
  zones: any = [];
  selectedZone: any = null;
  selectedAgent: any = null;
  chartDataByZone: any = [];
  isChartLoading: boolean = false;
  countries: any = [];
  formTabs: any[] = [

    {
      label: 'Agents',
      icon: 'heroMap',
      value: 'agents',
      step: 0
    },
  ];
  createdAgence: any = null;
  createdAgent: any = null;

  formStep: number = 0;

  selectedTypePassport: any = null;

  ngOnInit(): void {
    this.loadData()
  }

  ngAfterViewInit(): void {
    // Ne pas créer le chart ici, attendre les données
  }

  loadData() {
    console.log('Loading data..., services', this.services);
    this.isLoading = true;
    this.isChartLoading = true;

    this.agentService.get_agents({ page: 0, size: 10, agence_id: this.user?.agent?.agence?.id ?? null }).subscribe({
      next: (response) => {
        console.log('Agents récupérés avec succès:', response);
        const agentField = this.fields.find((f: any) => f.field_id === 'agent_id');
        if (agentField) {
          agentField.options = response.data.items.map((item: any) => ({
            value: item.id,
            label: item.firstname + ' ' + item.lastname
          })) || [];
        }
        this.cdr.detectChanges();
      },
    });

    this.typeVoucherService.get_type_vouchers().subscribe({
      next: (response) => {
        console.log('Types de vouchers récupérés avec succès:', response);
        const typeVoucherField = this.fields.find((f: any) => f.field_id === 'type_voucher_id');
        if (typeVoucherField) {
          typeVoucherField.options = response.data.map((item: any) => ({
            value: item.id,
            label: item.name
          })) || [];
        }
        this.cdr.detectChanges();
      },
    });

    this.passportService.get_type_passports().subscribe({
      next: (response) => {
        console.log('Types de passeports récupérés avec succès:', response);
        const typePassportField = this.fields.find((f: any) => f.field_id === 'type_passport_id');
        if (typePassportField) {
          typePassportField.options = response.data.map((item: any) => ({
            value: item.id,
            label: item.name
          })) || [];

        }
        this.cdr.detectChanges();
      },
    });



    this.paramAgentService.get_param_agents({page: 0, size: 10, agent_id: this.user?.agent?.id ?? null}).subscribe({
      next: (response) => {
        console.log('Types de passeports récupérés avec succès:', response);
        this.data = response.data.items || [];
        this.pagination.total = response.data?.length;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges(); // Déclencher la détection de changements
      },
    });


    // Simule le chargement des données
    this.pagination.total = this.data.length;
  }



  openDialog(action: 'add' | 'edit', data?: any) {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }

    // Préparer les données pour l'édition
    let distributeursData: any = {};
    let accountData: any = {};

    if (action === 'edit' && data) {
      console.log('Données de l\'agent pour édition:', data);
      
      // Mapper les données de l'agent - s'assurer que toutes les propriétés sont présentes
      distributeursData = {
        firstname: data.firstname || data.first_name || '',
        lastname: data.lastname || data.last_name || '',
        phone_number: data.phone_number || data.phone || '',
        email: data.email || '',
        address: data.address || '',
        zone_id: data.zone_id || data.zone?.id || data.zone_id || '',
        agent_code: data.agent_code || data.code || '',
        type_agent: data.type_agent || data.type || '',
      };

      this.step = 3
      this.formStep = 1;

      // Inclure toutes les autres propriétés de l'agent
      Object.keys(data).forEach(key => {
        if (!distributeursData.hasOwnProperty(key)) {
          distributeursData[key] = data[key];
        }
      });

      console.log('Données mappées de l\'agent:', distributeursData);

      // Mapper les données du compte si disponibles
      if (data.account) {
        accountData = {
          account_number: data.account.account_number || '',
          alias: data.account.alias || '',
          account_type: data.account.account_type || data.account.type || '',
          currency: data.account.currency || '',
          status: data.account.status || data.account.state || '',
          opening_date: data.account.opening_date || data.account.createdAt || data.account.created_at || ''
        };
        console.log('Données mappées du compte:', accountData);
      } else {
        console.warn('Aucune donnée de compte trouvée pour l\'agent');
      }
    }

    const dialogRef = this.dialog.open(TabsModal, {
      width: '60vw',
      maxWidth: '100vw',
      data: {
        distributeurs: action === 'edit' ? distributeursData : data,
        accountData: action === 'edit' ? accountData : null,
        action,
        step: this.step,
        fields: this.fields,
        formTabs: this.formTabs,
        formStep: this.formStep,
        onNextCall: this.formNext.bind(this), // Passez la fonction ici
      
        onPreviousCall: () => {
          console.log('Previous call Step:', this.step);
          if(this.step === 3){
            this.step = this.step - 2;
            this.formStep = this.formStep - 1;
      
            return;
          }
          if(this.step === 1){
            this.step = this.step - 1;
            this.formStep = this.formStep - 1;
            this.dialog.closeAll();
            return;
          }
          this.step = this.step - 1;
          this.formStep = this.formStep - 1;
          
          return;
        },
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.step = 0;
        this.formStep = 0;
        this.agentData = null;
        this.accountData = null;
        this.cdr.detectChanges();
        this.cdr.markForCheck();
        if (action === 'add') {
          this.loadData();
        }
        
        setTimeout(() => {
          this.cdr.detectChanges();
        }, 0);
      }
    });
  }


  formNext(data: any) {
    this.step++;
    console.log('Step:', this.step);
    this.formStep++;

    if (data.amount) {
      this.amount = data.amount;
    }

    if (this.step === 1) {
      
      this.createParamAgent(data);
      this.dialog.closeAll();
      this.cdr.detectChanges();
  

    }


    

    


  }

createParamAgent(data: any) {
  this.paramAgentService.create_param_agent(data).subscribe({
    next: (res) => {
      console.log('Paramètre de l\'agent créé avec succès:', res);
      this.ToastService.show('Paramètre de l\'agent créé avec succès', "success" )
      this.dialog.closeAll()
      this.loadData();
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Erreur lors de la création de l\'paramètre de l\'agent:', err?.message);
      this.ToastService.show('Une erreur c\'est produite lors de la création de l\'paramètre de l\'agent', "error" )
      this.dialog.closeAll()
      this.loadData();
      this.cdr.detectChanges();
    },
  });
}


     

  validerCode(e: any) {
    console.log('Code entré:', e);
    this.authCode = e;
    this.showAuthModal = false;
    this.step = 0;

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

    this.depotService.make_depot(data).subscribe({
      next: (res) => {
        console.log('Dépôt réussi:', res);
        
      
        this.ToastService.show('Dépôt effectué avec succès !', 'success');
      

        this.operationData = res?.data
        this.operationData.type = 'Dépot'
        this.step = 0;
        this.loadData();
        this.cdr.detectChanges();
        // Afficher le modal de succès
      },
      error: (err) => {
        console.error('Erreur lors du dépôt:', err?.message);
        this.isModalLoading = false
        this.showAuthModal = true
        this.ToastService.show('Une erreur c\'est produite ' + err?.message, "error" )
        // Vous pouvez afficher un message d'erreur ici
      },
    });
  }





  onAction(event: { actionId: string; row: any }): void {
    console.log('Action:', event.actionId, 'Item:', event.row);
  }

  addNew(): void {
    this.openDialog('add', null);
  }

  confirmerDepot(): void {
    console.log('Dépôt confirmé');
    this.showModal = false;
  }


  
  search(){
    this.isLoading = true;
    this.depotService.get_operations_by_agent({
      service_id: this.myService?.id || 2,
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



  activate_or_disable_type_passport(data: any) {
    this.dialog.closeAll()
    this.cdr.detectChanges();
    this.isModalLoading = true;
    this.showConfirm = false;
    this.isModalError = false;
    this.isError = false;
    this.cdr.detectChanges();
    
    let myData = {
      item_id: this.selectedZone.id,
      activate: data.activate ? false : true,
    } 
    this.passportService.activate_or_disable_type_passport(myData).subscribe({
      next: (response) => {
        console.log('service activé ou désactivé avec succès:', response);
        this.ToastService.show(`Agent ${myData.activate ? 'activé' : 'désactivé'} avec succès`, "success" )
        this.isModalLoading = false;
        this.isModalError = false;
        this.isError = false;
        this.loadData();
        this.cdr.detectChanges();
        this.dialog.closeAll();
      },
      error: (error) => {
          console.error('Erreur lors de l\'activation ou de la désactivation de l\'agent:', error);
        this.isModalLoading = false;
        this.isModalError = true;
        this.isError = true;
        this.ToastService.show('Une erreur c\'est produite ' + error?.message, "error" )
        this.cdr.detectChanges();
      }
    });
  }
  async handleDelete() {
    // Votre logique de suppression


   await this.activate_or_disable_type_passport(this.selectedTypePassport)

  
  }
  
  handleCancel() {
    this.showConfirm = false;
  }

  onActionAdmin(e: {actionId: string; row: any}){
    console.log('Action:', e);
    this.selectedTypePassport = e.row;
    if(e.actionId === 'view') {
      /* voir */
    }
    if(e.actionId === 'edit') {
      console.log('Données de l\'agent pour édition:', e.row);
      this.selectedTypePassport = e.row;
      this.step = 3;
      this.formStep = 1;
      this.openDialog('edit', e.row);
    }
    if(e.actionId === 'delete') {
      this.activate_or_disable_type_passport(e.row.id);
    }
  }
}
