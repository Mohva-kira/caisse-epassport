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
import { accountFields, agenceFields, agentFields } from '../../constants/fields';
import { Direction } from '@angular/cdk/bidi';
import { isTokenExpiredPayload } from '../../auth-guard';
import { AgenceService } from './agence-service';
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



// Enregistrer Chart.js au niveau du module
Chart.register(...registerables);

@Component({
  selector: 'app-reseaux',
  standalone: true,
  imports: [CommonModule, AdminTable, RecapitulatifModal, Skeleton, ModalSkeleton, AuthModal, SuccessModal, Error, NgIconComponent, Confirm],
  providers: [provideIcons({ heroTrash, heroCheckCircle, heroXCircle })],
  templateUrl: './reseaux.html',
  styleUrl: './reseaux.css'
})
export class Reseaux implements OnInit, AfterViewInit {
  @ViewChild('chartCanvas', { static: false }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  constructor(
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private operationService: OperationServices,
    private depotService: DepotServices,
    private clientService: ClientService,
    private ToastService: ToastService,
    private services_service: ServiceServicesList,
    private agenceService: AgenceService,
  ) {}



  private chart: any = null;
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
  columns: TableColumn[] = [
   
    {
      key: 'name',
      label: 'Nom ',
      type: 'text',
      sortable: true
    },
    {
      key: 'phone',
      label: 'Téléphone',
      type: 'text',
      sortable: true
    },
    {
      key: 'email',
      label: 'Email',
      type: 'text',
      sortable: true
    },
    {
      key: 'country.name',
      label: 'Pays',
      type: 'text',
      sortable: true
    },
    {
      key: 'createdAt',
      label: 'Date de création',
      type: 'date',
      format: 'date' as const,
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
    { id: 'view', label: 'Voir', icon: 'heroEye', color: 'primary' as const },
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
  fields : any = agenceFields;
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
    this.loadCountries();
    this.agenceService.get_agences({page: 0, size: 10}).subscribe({
      next: (response) => {
        console.log('Agences récupérées avec succès:', response);
        this.data = response.data?.items || [];
        this.pagination.total = response.data?.meta.totalItems;
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données:', error);
        this.isLoading = false;
        this.isError = true;
        this.cdr.detectChanges();
      },
    });
  
    this.agenceService.get_agent_by_type({ agent_type: 'PRINCIPAL', page: this.fetchPagination.page, size: this.fetchPagination.pageSize }).subscribe({
      next: (response) => {
        console.log('Agents récupérés avec succès:', response);
        // Mettre à jour les données de la table avec la réponse de l'API
        this.data = response.data?.items || []; // Assurez-vous que la réponse contient une propriété 'agents'
        this.pagination.total = response.data?.meta.totalItems; // Mettre à jour le total pour la pagination
        this.isLoading = false;
        this.isError = false;
        this.cdr.detectChanges(); // Déclencher la détection de changements
      },
    });

    this.agenceService.get_zones_by_agent().subscribe({
      next: (response) => {
        console.log('Zones récupérées avec succès:', response);
        this.zones = response.data || [];
      },
    });
    // Simule le chargement des données
    this.pagination.total = this.data.length;
  }

  loadCountries() {
    this.agenceService.get_countries().subscribe({
      next: (response) => {
        console.log('Pays récupérés avec succès:', response);
        this.countries = response.data || [];
        const countryField = this.fields.find((f: any) => f.field_id === 'country_id');
        if (countryField) {
          countryField.options = this.countries.map((country: any) => ({
            value: country.id,
            label: country.name
          }));
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors du chargement des pays:', error);
        this.isError = true;
        this.cdr.detectChanges();
      },
    });
  }

  getZoneColor(zone: any): string {
    return this.chartColors[this.zones.indexOf(zone)];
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
        fields: this.step < 2 ? this.fields : this.fields2,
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
      
      this.createAgence(data);
      this.dialog.closeAll();
      this.cdr.detectChanges();
      this.step = this.step + 2;

    }


    if (this.step === 3) {
      console.log('Adding new agent', this.agentData);
     this.addNew();
     
     this.cdr.detectChanges();
   }

    if (this.step === 4) {
      this.createAgent(data);
      this.cdr.detectChanges();
    }

    


  }

createAgence(data: any) {
  this.agenceService.create_agence(data).subscribe({
    next: (res) => {
      console.log('Agence créée avec succès:', res);
      this.createdAgence = res?.data;
    },
    error: (err) => {
      console.error('Erreur lors de la création de l\'agence:', err?.message);
      this.ToastService.show('Une erreur c\'est produite lors de la création de l\'agence', "error" )
      this.dialog.closeAll()
      this.cdr.detectChanges();
    },
  });
}

  generateRecu(res: any) {
    this.operationService.generate_receipt(res?.data).subscribe({
      next: (resReceipt) => {
        console.log('Reçu généré:', resReceipt);
        this.myReceipt = resReceipt?.data;


        console.log('Operation data for receipt:', this.myReceipt);
        this.showSuccessModal = true;
        this.isModalLoading = false;
        this.isModalError = false;
        this.isModalLoading = false;
        this.isModalError = false;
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

        this.ToastService.show('Erreur lors de la génération du reçu: ' + errReceipt?.message, 'error');
        this.generateRecu(res);
        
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
        this.generateRecu(res);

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

 onZoneNameChange(event: any): void {
  this.zoneName = event.target.value;
}
onZoneLongitudeChange(event: any): void {
  this.zoneLongitude = event.target.value;
}
onZoneLatitudeChange(event: any): void {
  this.zoneLatitude = event.target.value;
}
  createZone(): void {
    console.log('Création de la zone', this.zoneName, this.zoneLongitude, this.zoneLatitude);
    this.isZoneLoading = true;
    this.agenceService.create_zone({ name: this.zoneName, longitude: this.zoneLongitude, latitude: this.zoneLatitude }).subscribe({
      next: (res) => {
        console.log('Zone créée avec succès:', res);
        this.ToastService.show('Zone créée avec succès', "success" )
        this.isModalLoading = false
        this.showAuthModal = false
        this.isZoneLoading = false
        this.dialog.closeAll()
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors de la création de la zone:', err?.message);
        this.isZoneLoading = false
        this.ToastService.show('Une erreur c\'est produite ' + err?.message, "error" )
        this.dialog.closeAll()
        this.cdr.detectChanges();
      },
    });
  }


  private async createPieChart(): Promise<void> {
    if (!this.chartCanvas?.nativeElement) {
      console.error('Canvas element not found');
      return;
    }

    // Détruire le chart existant s'il existe
    if (this.chart) {
      this.chart.destroy();
      this.chart = null;
    }

    // Vérifier qu'on a des données
    const dataToUse = this.chartDataByZone && this.chartDataByZone.length > 0 
      ? this.chartDataByZone 
      : this.chartData;
    
    if (!dataToUse || dataToUse.length === 0) {
      console.warn('No chart data available');
      return;
    }

    try {
      const { Chart, registerables } = await import('chart.js');
      Chart.register(...registerables);

      const ctx = this.chartCanvas.nativeElement.getContext('2d');
      if (!ctx) return;

      this.chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: dataToUse.map((item: any) => item.label),
          datasets: [{
            data: dataToUse.map((item: any) => item.value),
            backgroundColor: dataToUse.map((item: any, index: number) => this.chartColors[index % this.chartColors.length]),
            borderWidth: 2,
            borderColor: '#ffffff',
            hoverBorderWidth: 3,
            hoverOffset: 10
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '60%',
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              enabled: true,
              backgroundColor: 'rgba(31, 41, 55, 0.9)',
              titleColor: '#ffffff',
              bodyColor: '#ffffff',
              cornerRadius: 8,
              callbacks: {
                label: (context) => {
                  const value = context.parsed;
                  const total = this.getTotalSales();
                  const percentage = ((value / total) * 100).toFixed(1);
                  return `${context.label}: ${value.toLocaleString()} (${percentage}%)`;
                }
              }
            }
          },
          animation: {
            animateRotate: true,
            duration: 1000
          }
        }
      });
    } catch (error) {
      console.error('Error creating pie chart:', error);
    }
  }

  getTotalSales(): number {
    const dataToUse = this.chartDataByZone && this.chartDataByZone.length > 0 
      ? this.chartDataByZone 
      : this.chartData;
    return dataToUse.reduce((total: number, item: any) => total + item.value, 0);
  }

  onAction(event: { actionId: string; row: any }): void {
    console.log('Action:', event.actionId, 'Item:', event.row);
  }

  addNew(): void {
    this.openDialog('add', null);
  }

  createAgent(data: any): void {
    let randomnAccount = Math.floor(100000000 + Math.random() * 900000000).toString();
    let randomnAlias = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

    console.log('Data:', data);
    this.isModalLoading = true;
    this.showAuthModal = false;
    this.dialog.closeAll();
    this.cdr.detectChanges();

    let myData = {
      agent: data,
      account: this.accountData,
      // zone: {
      //   name: data?.zone?.name,
      //   description: data?.zone?.description,
      // },
    };

    if(this.createdAgence) {
  data.agence_id = this.createdAgence.id;
    }
   
  this.agenceService.create_agent(data).subscribe({
      next: (res) => {
        if(this.selectedAgent) {
          this.ToastService.show('Agent mis à jour avec succès', "success" )
        } else {
          this.ToastService.show('Agent créé avec succès', "success" )
        }
        this.dialog.closeAll()
        this.isModalLoading = false
        this.showAuthModal = false
        this.selectedAgent = null;
        this.loadData();
        this.cdr.detectChanges();
        this.agentDetail(res?.data);
      },
      error: (err) => {
        console.error('Erreur lors de la création de l\'agent:', err?.message);
        if(this.selectedAgent) {
          this.ToastService.show('Une erreur c\'est produite lors de la mise à jour de l\'agent', "error" )
        } else {
          this.ToastService.show('Une erreur c\'est produite lors de la création de l\'agent', "error" )
        } 
        this.isModalLoading = false
        this.showAuthModal = true
        this.dialog.closeAll()
        this.cdr.detectChanges();
      },
    });
  }

  confirmerDepot(): void {
    console.log('Dépôt confirmé');
    this.showModal = false;
  }

  agentDetail(agent: any): void {
    console.log('Détails de l\'agent:', agent);
 
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    this.dialog.open(AgentDetail, {
      width: '60vw',
      maxWidth: '100vw',
      data: agent,
      direction: varDirection,
      autoFocus: false,
    });

  
    this.cdr.detectChanges();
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

  deleteZone(zone: any): void {
    console.log('Suppression de la zone', zone);
    this.selectedZone = zone;
    this.showConfirm = true;
    this.cdr.detectChanges();
  }

  activate_or_disable_zone(data: any) {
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
    this.agenceService.activate_or_disable_agent(myData).subscribe({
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


   await this.activate_or_disable_zone(this.selectedZone)

  
  }
  
  handleCancel() {
    this.showConfirm = false;
  }

  onActionAdmin(e: {actionId: string; row: any}){
    console.log('Action:', e);
    this.selectedAgent = e.row;
    if(e.actionId === 'view') {
      this.agentDetail(e.row);
    }
    if(e.actionId === 'edit') {
      console.log('Données de l\'agent pour édition:', e.row);
      this.selectedAgent = e.row;
      this.step = 3;
      this.formStep = 1;
      this.openDialog('edit', e.row);
    }
    if(e.actionId === 'delete') {
      this.deleteZone(e.row);
    }
  }
}