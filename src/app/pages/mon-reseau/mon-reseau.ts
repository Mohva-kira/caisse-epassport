import { ChangeDetectorRef, Component } from '@angular/core';
import { Table, TableAction, TableColumn, TableFilter, TablePagination } from '../../components/table/table';
import { CommonModule, DatePipe } from '@angular/common';
import { Skeleton } from '../../components/skeleton/skeleton';
import { Error } from '../../components/error/error';
import { AdminTable } from '../../components/admin-table/admin-table';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { ionRefreshOutline, ionSearchOutline } from '@ng-icons/ionicons';
import { AgentsService } from '../agents/agents-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { currentUser } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard';
import { MatDialog } from '@angular/material/dialog';
import { AllFieldsFormComponent } from '../../components/form-dialog/form-dialog.component';
import { Direction } from '@angular/cdk/bidi';
import { agentFields } from '../../constants/fields';
import { AgentDetail } from '../../components/agent-detail/agent-detail';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-mon-reseau',
  imports: [
    Table,
    DatePipe,
    Skeleton,
    CommonModule,
    Error,
    AdminTable,
    NgIconComponent,
  ],
  providers: [provideIcons({ ionRefreshOutline, ionSearchOutline })],
  templateUrl: './mon-reseau.html',
  styleUrl: './mon-reseau.css',
})
export class MonReseau {
  columns: TableColumn[] = [
    { key: 'lastname', label: 'Nom', sortable: true },
    { key: 'firstname', label: 'Prénom', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone_number', label: 'Téléphone', sortable: true },
    { key: 'createdAt', label: 'Date création', sortable: true, format: 'date' },
    { key: 'activate', label: 'Statut', sortable: true }
  ];

  pageSize: number = 10;

  filters: TableFilter[] = [
    // { key: 'type', type: 'text', label: 'Type' },
    // { key: 'recepteur', label: 'Récepteur', type: 'text' },
  ];

  pagination: TablePagination = { page: 1, pageSize: 10, total: 0 };
  fetchedPagination: TablePagination = { page: 0, pageSize: 10, total: 0 };

  actions: TableAction[] = [
    { id: 'voir', label: 'Voir' },
    { id: 'suppr', label: 'Suppr', confirm: true }
  ];

  data: any[] = [];
  isLoading: boolean = false;
  isError: boolean = false;
  errorMessage: string = '';
  user: any = currentUser();
  isExporting = false;
  filtersValues: any = {};
  start_date: string | null = null;
  end_date: string | null = null;
  fields: any = agentFields

  constructor(
    private cdr: ChangeDetectorRef,
    private agentsService: AgentsService,
    private toastService: ToastService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    console.log('isLoading', this.isLoading);
    this.loadData();
  }

  handleRetry() {
    this.isLoading = true;
    this.isError = false;
    this.loadData();
  }

  handleClose() {
    this.isError = false;
    this.loadData();
  }

  addNew() {
    this.openDialog('add', null);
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
        
        action,
        type: 'frais',
       
        fields: this.fields ,
      
        onNextCall: this.submitForm.bind(this),
        // onFunctionCall: console.log('Fonction call', this), 
        // confirmCall: this.submitForm.bind(this),
        // checkAliasCall: this.checkAlias.bind(this),
        // onForgotPasswordCall: this.onForgotPassword.bind(this),
        onPreviousCall: (currentData?: any) => {
          // Sauvegarder les données de l'étape actuelle
          if (currentData) {
            
          }
          
          // Décrémenter le step
         
          
          // Fermer le dialog actuel
          this.dialog.closeAll();
          
          // Rouvrir le dialog précédent avec les données sauvegardées
          setTimeout(() => {
            let previousData = null;
            
            
            this.openDialog('add', previousData);
            this.cdr.detectChanges();
          }, 100);
        },
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Réinitialiser les données sauvegardées si le dialog est fermé
       
        this.cdr.detectChanges();
        this.cdr.markForCheck();  
        if (action === 'add') {
          this.loadData();
        }
      }
    });
  }


  loadData() {
    this.isLoading = true;
    
    if (!this.user?.agent?.id) {
      this.isLoading = false;
      this.isError = true;
      this.errorMessage = "Aucun agent connecté trouvé.";
      this.cdr.detectChanges();
      return;
    }

    this.agentsService.get_sub_agents_by_agent({ agent_id: this.user.agent.id, page: this.fetchedPagination.page, size: this.fetchedPagination.pageSize }).subscribe({
      next: (res) => {
        console.log('Sous-agents récupérés:', res);
        this.data = res?.data?.items || res?.data || [];
        this.pagination.total = res?.data?.meta?.totalItems || this.data.length;
        this.isError = false;
        this.errorMessage = '';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors de la récupération des sous-agents:', err);
        isTokenExpiredPayload(err?.error || err);
        this.toastService.show(
          err?.error?.message || err?.message || "Erreur lors du chargement des agents du réseau. Veuillez réessayer.",
          'error'
        );
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = err?.error?.message || err?.message || "Erreur lors du chargement des agents du réseau. Veuillez réessayer.";
        this.cdr.detectChanges();
      },
    });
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

  async onFilterChange(filters: any) {
    console.log('Filters changed:', filters);
    this.filtersValues = { ...this.filtersValues, ...filters };
    await this.loadData();
    this.isLoading = false;
  }

  onAction(event: {actionId: string; row: any}) {
    console.log('Action triggered:', event);
    if (event.actionId === 'voir') {
      this.openAgentDetail(event.row);
    }
  }

  onActionAdmin(event: {actionId: string; row: any}) {
    console.log('Admin action triggered:', event);
    if (event.actionId === 'voir') {
      this.openAgentDetail(event.row);
    }
  }

  onStartDateChange(event: any) {
    this.start_date = event.target.value;
  }

  onEndDateChange(event: any) {
    this.end_date = event.target.value;
  }

  submitForm(data: any) {

    data.agent_id = this.user.agent.id;
   this.agentsService.create_sub_agent(data).subscribe({
    next: (res) => {
      console.log('Sous-agent créé:', res);
      this.toastService.show('Sous-agent créé avec succès.', 'success');
      this.loadData();
      this.dialog.closeAll();
    },
        error: (err) => {
        console.error('Erreur lors de la création du sous-agent:', err);
        this.toastService.show(err?.error?.message || err?.message || "Erreur lors de la création du sous-agent. Veuillez réessayer.", 'error');
        
      }
    });
  }

  search() {
    this.loadData();
  }

  resetFilter() {
    this.start_date = null;
    this.end_date = null;
    this.filtersValues = {};
    this.loadData();
  }

  activate_or_disable_agent(agent: any) {
    console.log('Agent à activer ou désactiver:', agent);
  
    this.agentsService.activate_or_disable_agent(agent).subscribe({
      next: (res) => {
        console.log('Agent activé ou désactivé:', res);
      },
      error: (err) => {
        console.error('Erreur lors de l\'activation ou de la désactivation de l\'agent:', err);
      }
    });
  }


  async exportExcelClient(type: any) {
    this.isExporting = true;
    this.cdr.detectChanges();

    try {
      if (!this.user?.agent?.id) {
        this.toastService.show("Aucun agent connecté trouvé.", 'error');
        this.isExporting = false;
        this.cdr.detectChanges();
        return;
      }

      // Récupérer toutes les données pour l'export
      const requestPayload = {
        agent_id: this.user.agent.id,
        page: 0,
        size: 10000, // Grand nombre pour récupérer toutes les données
      };

      const res: any = await firstValueFrom(
        this.agentsService.get_sub_agents_by_agent(requestPayload)
      );

      console.log('Données à exporter:', res);
      const dataExport: any[] = res?.data?.items || res?.data || [];

      if (!dataExport.length) {
        this.toastService.show('Aucune donnée trouvée pour l\'export.', 'info');
        this.isExporting = false;
        this.cdr.detectChanges();
        return;
      }

      // Construire un tableau plat basé sur les colonnes définies
      const exportData = dataExport.map((item: any) => {
        const row: any = {};
        this.columns.forEach(col => {
          let val = item[col.key];
          // Formater les dates si nécessaire
          if (col.format === 'date' && val) {
            val = new Date(val).toLocaleDateString('fr-FR');
          }
          // Formater le statut
          if (col.key === 'activate') {
            val = val ? 'Actif' : 'Inactif';
          }
          row[col.label || col.key] = val != null ? val : '';
        });
        return row;
      });

      const pathname = window.location.pathname;
      const filenameBase = `mon_reseau_agents_${pathname}_${new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[:T]/g, '-')}`;

      // Exporter selon le type spécifié
      switch (type?.value) {
        case 'excel': {
          const XLSX = await import('xlsx');
          const ws = XLSX.utils.json_to_sheet(exportData);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Agents');
          XLSX.writeFile(wb, `${filenameBase}.xlsx`);
          this.toastService.show('Export Excel généré.', 'success');
          break;
        }

        case 'pdf': {
          const jsPDFModule = await import('jspdf');
          const autoTable = (await import('jspdf-autotable')).default;
          const { jsPDF } = jsPDFModule as any;

          const doc = new jsPDF();
          const headers = Object.keys(exportData[0]);
          const body = exportData.map((row: any) =>
            headers.map(h => (row[h] != null ? String(row[h]) : ''))
          );

          autoTable(doc, {
            head: [headers],
            body,
            styles: { fontSize: 8 },
            margin: { top: 10 },
          });

          doc.save(`${filenameBase}.pdf`);
          this.toastService.show('Export PDF généré.', 'success');
          break;
        }

        case 'csv': {
          const Papa = await import('papaparse');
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
          XLSX.utils.book_append_sheet(wb, ws, 'Agents');
          XLSX.writeFile(wb, `${filenameBase}.xlsx`);
          this.toastService.show('Format non reconnu. Export Excel généré par défaut.', 'warning');
          break;
        }
      }
    } catch (err: any) {
      console.error('Erreur lors de l\'export:', err);
      isTokenExpiredPayload(err?.error || err);
      this.toastService.show(
        err?.error?.message || err?.message || 'Erreur lors de l\'export.',
        'error'
      );
    } finally {
      this.isExporting = false;
      this.cdr.detectChanges();
    }
  }

  openAgentDetail(agent: any) {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(AgentDetail, {
      width: '70vw',
      maxWidth: '100vw',
      maxHeight: '90vh',
      data: {
        agent: agent
      },
      direction: varDirection,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Rafraîchir les données si nécessaire
        this.loadData();
        this.cdr.detectChanges();
      }
    });
  }


}
