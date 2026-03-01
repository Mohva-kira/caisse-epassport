import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CardServiceAdmin } from '../../components/card-service-admin/card-service-admin';
import { CardChart } from '../../components/card-chart/card-chart';
import { QuickActions } from '../../components/quick-actions/quick-actions';
import { DepotServices } from '../../pages/depot/depot-services';
import { CardServiceAdminSkeleton } from '../../components/card-service-admin-skeleton/card-service-admin-skeleton';
import { AgenceService } from '../reseaux/agence-service';
import { AgentsService } from '../../pages/agents/agents-service';
import { History } from '../../components/history/history';
import { EpassportService } from '../../pages/epassport/epassport-service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, CardServiceAdmin, CardChart, QuickActions, CardServiceAdminSkeleton, History],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardAdmin {
  isLoading: boolean = true;
  pendingValidationCount: number = 0;
  totalConfirmedVouchers: number = 0;
  totalCanceledVouchers: number = 0;
  pendingCancellationCount: number = 0;
  myServices: Array<{
    title: string;
    amount?: number;
    nb_operation?: number;
    data?: Array<any>;
    icon?: string;
    totalConfirmedVouchers?: number;
    totalCanceledVouchers?: number;
    pendingCancellationCount?: number;
  }> = [
    {
      title: 'Agences existantes',
      amount: 0,
      nb_operation: 0,
      data: [
        {
          name: 'Siege',
          value: 359
        },
        {
          name: 'Faladie',
          value: 125
        },
        {
          name: 'Kalaban',
          value: 79
        },
      
      ],
      icon: `
        <div class="flex  rounded-full items-center justify-center gap-1 p-2 shadow-xs">
          <svg width="53" height="53" viewBox="0 0 53 53" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Bâtiment agence -->
            <rect x="12" y="18" width="29" height="25" rx="2" fill="#15D2B6" fill-opacity="0.2" stroke="#15D2B6" stroke-width="2.5"/>
            <rect x="12" y="18" width="29" height="25" rx="2" stroke="#15D2B6" stroke-width="2.5"/>
            
            <!-- Porte -->
            <rect x="22" y="32" width="9" height="11" rx="1" fill="#15D2B6"/>
            
            <!-- Fenêtres -->
            <rect x="16" y="22" width="5" height="5" rx="0.5" fill="#15D2B6"/>
            <rect x="32" y="22" width="5" height="5" rx="0.5" fill="#15D2B6"/>
            
            <!-- Toit -->
            <path d="M10 18L26.5 8L43 18" stroke="#15D2B6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            
            <!-- Drapeau -->
            <line x1="26.5" y1="8" x2="26.5" y2="4" stroke="#15D2B6" stroke-width="2" stroke-linecap="round"/>
            <rect x="26.5" y="4" width="6" height="4" fill="#15D2B6"/>
          </svg>
        </div>
      `,
    },
    {
      title: 'Ventes par agents',
      amount: 0,
      nb_operation: 0,
      data: [
        {
          name: 'Dramane Diallo',
          value: 2000000
        },
        {
          name: 'Aminata Sow',
          value: 1500000
        },
        {
          name: 'Amadou Keita',
          value: 1000000
        },
      ],
      icon: `
         <div class="flex  rounded-full items-center justify-center gap-1 p-2 shadow-xs">
  <svg width="50" height="50" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- Personne agent -->
    <circle cx="25" cy="16.667" r="6.25" stroke="#F65464" stroke-width="2.5"/>
    <path d="M12.5 39.583c0-6.904 5.596-12.5 12.5-12.5s12.5 5.596 12.5 12.5" stroke="#F65464" stroke-width="2.5" stroke-linecap="round"/>
    
    <!-- Badge/identifiant -->
    <circle cx="25" cy="16.667" r="3" fill="#F65464" fill-opacity="0.2"/>
    
    <!-- Graphique de ventes -->
    <rect x="8" y="30" width="4" height="8" fill="#F65464" fill-opacity="0.6"/>
    <rect x="14" y="26" width="4" height="12" fill="#F65464" fill-opacity="0.6"/>
    <rect x="20" y="28" width="4" height="10" fill="#F65464" fill-opacity="0.6"/>
    <rect x="26" y="24" width="4" height="14" fill="#F65464"/>
    <rect x="32" y="30" width="4" height="8" fill="#F65464" fill-opacity="0.6"/>
    <rect x="38" y="32" width="4" height="6" fill="#F65464" fill-opacity="0.6"/>
  </svg>
</div>
      `,
    },
   {
    title: 'Vouchers ',
    amount: 0,
    nb_operation: 0,
    data: [
      {
        name: 'Confirmés',
        value: this.totalConfirmedVouchers
      },
      {
        name: 'Annulés',
        value: this.totalCanceledVouchers
      },
      {
        name: 'En attente d\'annulation',
        value: this.pendingCancellationCount
      },
    ],
    icon: `
    <div class="flex  rounded-full items-center justify-center gap-1 p-2 shadow-xs">
    <svg width="50" height="50" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
    </svg>
      </div>
    `,
   },
  ];

  constructor(
    private depotService: DepotServices, 
    private cdr: ChangeDetectorRef, 
    private agenceService: AgenceService,
    private agentsService: AgentsService,
    private router: Router,
    private epassportService: EpassportService
  ) {}
  ngOnInit() {
    this.loadData();
    this.loadPendingValidationCount();
    this.cdr.detectChanges();
  }
  loadData() {
    this.isLoading = true;
    
    // Calculer la date du début du mois en cours
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const start_date = startOfMonth.toISOString().split('T')[0];
    const end_date = now.toISOString().split('T')[0];

    // Charger les agences et calculer les ventes par agence
    this.agenceService.get_agences({ page: 0, size: 1000 }).subscribe({
      next: (agencesRes) => {
        const agences = agencesRes?.data?.items || [];
        this.myServices[0].amount = agences.length;
        
        // Récupérer tous les agents pour mapper les agences
        this.agentsService.get_agents({ page: 0, size: 1000, agence_id: null }).subscribe({
          next: (agentsRes) => {
            const agents = agentsRes?.data?.items || [];
            
            // Créer un map agent_id -> agence_id
            const agentToAgenceMap = new Map<number, number>();
            agents.forEach((agent: any) => {
              // Vérifier différentes structures possibles pour l'agence
              if (agent.agence?.id) {
                agentToAgenceMap.set(agent.id, agent.agence.id);
              } else if (agent.agence_id) {
                agentToAgenceMap.set(agent.id, agent.agence_id);
              }
            });

            // Récupérer toutes les opérations du mois en cours
            this.depotService.get_operations_all({
              page: 0,
              size: 10000,
              start_date: start_date,
              end_date: end_date
            }).subscribe({
              next: (operationsRes) => {
                const operations = operationsRes?.data?.items || [];
                
                // Grouper les ventes par agence
                const ventesParAgence = new Map<number, { name: string; count: number }>();
                
                agences.forEach((agence: any) => {
                  ventesParAgence.set(agence.id, { name: agence.name, count: 0 });
                });

                operations.forEach((operation: any) => {
                  if (operation.agent?.id) {
                    const agenceId = agentToAgenceMap.get(operation.agent.id);
                    if (agenceId && ventesParAgence.has(agenceId)) {
                      const agenceData = ventesParAgence.get(agenceId)!;
                      agenceData.count++;
                    }
                  }
                });

                // Convertir en tableau et trier par nombre de ventes décroissant, limiter aux 3 premières
                const agenceData = Array.from(ventesParAgence.values())
                  .map(item => ({
                    name: item.name,
                    value: item.count
                  }))
                  .sort((a, b) => b.value - a.value)
                  .slice(0, 3); // Limiter aux 3 agences les plus vendeuses

                this.myServices[0].data = agenceData;
                this.myServices[0].nb_operation = agenceData.reduce((sum, item) => sum + item.value, 0);
                this.cdr.detectChanges();
                this.loadAgentsData(start_date, end_date);
                this.loadVouchersStatistics(start_date, end_date);
              },
              error: (error) => {
                console.error('Erreur lors du chargement des opérations:', error);
                this.isLoading = false;
                this.cdr.detectChanges();
              }
            });
          },
          error: (error) => {
            console.error('Erreur lors du chargement des agents:', error);
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
      },
      error: (error) => {
        console.error('Erreur lors du chargement des agences:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadAgentsData(start_date: string, end_date: string) {
    // Charger les agents et calculer les ventes par agent
    this.agentsService.get_agents({ page: 0, size: 1000, agence_id: null }).subscribe({
      next: (agentsRes) => {
        const agents = agentsRes?.data?.items || [];
        this.myServices[1].nb_operation = agents.length;

        // Créer un map agent_id -> nom complet
        const agentMap = new Map<number, string>();
        agents.forEach((agent: any) => {
          const fullName = `${agent.firstname || ''} ${agent.lastname || ''}`.trim() || agent.name || `Agent ${agent.id}`;
          agentMap.set(agent.id, fullName);
        });

        // Récupérer toutes les opérations du mois en cours
        this.depotService.get_operations_all({
          page: 0,
          size: 10000,
          start_date: start_date,
          end_date: end_date
        }).subscribe({
          next: (operationsRes) => {
            const operations = operationsRes?.data?.items || [];
            
            // Grouper les montants vendus par agent
            const montantsParAgent = new Map<number, number>();
            
            operations.forEach((operation: any) => {
              if (operation.agent?.id && operation.amount) {
                const currentAmount = montantsParAgent.get(operation.agent.id) || 0;
                const operationAmount = parseFloat(operation.amount) || 0;
                montantsParAgent.set(operation.agent.id, currentAmount + operationAmount);
              }
            });

            // Convertir en tableau avec les noms des agents et trier par montant vendu décroissant
            const agentData = Array.from(montantsParAgent.entries())
              .map(([agentId, amount]) => ({
                name: agentMap.get(agentId) || `Agent ${agentId}`,
                value: Math.round(amount) // Montant vendu en F
              }))
              .sort((a, b) => b.value - a.value)
              .slice(0, 3); // Limiter aux 3 agents les plus efficaces

            this.myServices[1].data = agentData;
            this.myServices[1].amount = montantsParAgent.size > 0 
              ? Math.round(Array.from(montantsParAgent.values()).reduce((sum, amount) => sum + amount, 0))
              : 0;
            
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: (error) => {
            console.error('Erreur lors du chargement des opérations pour les agents:', error);
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
      },
      error: (error) => {
        console.error('Erreur lors du chargement des agents:', error);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  private updateVouchersServiceData() {
    if (this.myServices[2]) {
      this.myServices[2].data = [
        {
          name: 'Confirmés',
          value: this.totalConfirmedVouchers
        },
        {
          name: 'Annulés',
          value: this.totalCanceledVouchers
        },
        {
          name: 'En attente d\'annulation',
          value: this.pendingCancellationCount
        }
      ];
    }
  }

  loadVouchersStatistics(start_date: string, end_date: string) {
    // Récupérer tous les vouchers du mois en cours
    this.epassportService.get_vouchers_by_page({ 
      page: 0, 
      size: 10000,
      start_date: start_date,
      end_date: end_date
    }).subscribe({
      next: (response) => {
        const vouchers = response.data?.items || [];
        
        // Compter les vouchers par statut
        this.totalConfirmedVouchers = vouchers.filter((voucher: any) => 
          voucher.status === 'CONFIRMED' || voucher.status === 'confirmed'
        ).length;
        
        this.totalCanceledVouchers = vouchers.filter((voucher: any) => 
          voucher.status === 'CANCELED' || voucher.status === 'canceled'
        ).length;
        
        // Mettre à jour les données du service "Vouchers"
        if (this.myServices[2]) {
          this.myServices[2].nb_operation = vouchers.length;
        }
        
        this.updateVouchersServiceData();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors du chargement des statistiques des vouchers:', err);
        this.totalConfirmedVouchers = 0;
        this.totalCanceledVouchers = 0;
        this.cdr.detectChanges();
      }
    });
    
    // Charger les vouchers en attente d'annulation
    this.epassportService.get_vouchers_to_cancel({ page: 0, size: 1000 }).subscribe({
      next: (response) => {
        const pendingVouchers = response.data?.items || (Array.isArray(response.data) ? response.data : []);
        this.pendingCancellationCount = response.data?.meta?.totalItems || pendingVouchers.length;
        this.pendingValidationCount = this.pendingCancellationCount;
        
        // Mettre à jour les données du service "Vouchers" avec le nombre réel
        this.updateVouchersServiceData();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors du chargement du nombre de vouchers en attente d\'annulation:', err);
        this.pendingCancellationCount = 0;
        this.cdr.detectChanges();
      }
    });
  }

  loadPendingValidationCount() {
    this.epassportService.get_vouchers_to_cancel({ page: 0, size: 1000 }).subscribe({
      next: (response) => {
        const vouchers = response.data?.items || (Array.isArray(response.data) ? response.data : []);
        this.pendingValidationCount = response.data?.meta?.totalItems || vouchers.length;
        this.pendingCancellationCount = this.pendingValidationCount;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors du chargement du nombre de vouchers en attente de validation:', err);
        this.pendingValidationCount = 0;
        this.pendingCancellationCount = 0;
        this.cdr.detectChanges();
      }
    });
  }

  navigateToPendingVouchers() {
    this.router.navigate(['/admin/paiement/epassport'], {
      queryParams: { status: 'WAITING' }
    });
  }
}
