import { ChangeDetectorRef, Component } from '@angular/core';
import { CardServiceAdmin } from '../../components/card-service-admin/card-service-admin';
import { CardChart } from '../../components/card-chart/card-chart';
import { QuickActions } from '../../components/quick-actions/quick-actions';
import { DepotServices } from '../../pages/depot/depot-services';
import { CardServiceAdminSkeleton } from '../../components/card-service-admin-skeleton/card-service-admin-skeleton';
import { AgenceService } from '../reseaux/agence-service';
import { History } from '../../components/history/history';

@Component({
  selector: 'app-dashboard',
  imports: [CardServiceAdmin, CardChart, QuickActions, CardServiceAdminSkeleton, History],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardAdmin {
  isLoading: boolean = true;
  myServices: Array<{
    title: string;
    amount?: number;
    nb_operation?: number;
    data?: Array<any>;
    icon?: string;
  }> = [
    {
      title: 'Réseaux actifs',
      amount: 1867701800,
      nb_operation: 0,
      data: [
        {
          zone_name: 'Koulikoro',
          total_amount: 17,
        },
        {
          zone_name: 'Paris',
          total_amount: 10,
        },
        {
          zone_name: 'Madrid',
          value: 3,
        },
      ],
      icon: `
        <div class="flex  rounded-full items-center justify-center gap-1 p-2 shadow-xs">
          <svg width="53" height="53" viewBox="0 0 53 53" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Nœud central -->
            <circle cx="26.5" cy="26.5" r="8" fill="#15D2B6"/>
            <circle cx="26.5" cy="26.5" r="5.5" fill="white"/>
            
            <!-- Nœuds périphériques -->
            <circle cx="26.5" cy="10" r="5" fill="#15D2B6"/>
            <circle cx="43" cy="18" r="5" fill="#15D2B6"/>
            <circle cx="43" cy="35" r="5" fill="#15D2B6"/>
            <circle cx="26.5" cy="43" r="5" fill="#15D2B6"/>
            <circle cx="10" cy="35" r="5" fill="#15D2B6"/>
            <circle cx="10" cy="18" r="5" fill="#15D2B6"/>
            
            <!-- Lignes de connexion -->
            <line x1="26.5" y1="21.5" x2="26.5" y2="15" stroke="#15D2B6" stroke-width="2" stroke-linecap="round"/>
            <line x1="31.5" y1="26.5" x2="38" y2="18" stroke="#15D2B6" stroke-width="2" stroke-linecap="round"/>
            <line x1="31.5" y1="31.5" x2="38" y2="35" stroke="#15D2B6" stroke-width="2" stroke-linecap="round"/>
            <line x1="26.5" y1="34.5" x2="26.5" y2="38" stroke="#15D2B6" stroke-width="2" stroke-linecap="round"/>
            <line x1="21.5" y1="31.5" x2="15" y2="35" stroke="#15D2B6" stroke-width="2" stroke-linecap="round"/>
            <line x1="21.5" y1="26.5" x2="15" y2="18" stroke="#15D2B6" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
      `,
    },
    {
      title: 'Services',
      amount: 0,
      nb_operation: 0,
      data: [
        {
          name: 'Passports',
          value: 100,
        },
        {
          name: 'Depots',
          value: 20,
        },
        {
          name: 'Retraits',
          value: 75,
        },
      ],
      icon: `
         <div class="flex  rounded-full items-center justify-center gap-1 p-2 shadow-xs">
  <svg width="50" height="50" viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- Personne -->
    <circle cx="25" cy="16.667" r="6.25" stroke="#F65464" stroke-width="2.5"/>
    <path d="M12.5 39.583c0-6.904 5.596-12.5 12.5-12.5s12.5 5.596 12.5 12.5" stroke="#F65464" stroke-width="2.5" stroke-linecap="round"/>
    
    <!-- Panier/commerce -->
    <path d="M35.417 20.833L37.5 31.25H41.667l-2.084-10.417" stroke="#F65464" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="37.5" y="31.25" width="6.25" height="6.25" stroke="#F65464" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="39.583" cy="39.583" r="2.083" stroke="#F65464" stroke-width="2.5"/>
    
    <!-- Dollar/monnaie -->
    <circle cx="8.333" cy="25" r="6.25" stroke="#F65464" stroke-width="2" fill="#F65464" fill-opacity="0.1"/>
    <path d="M8.333 22.917v4.166M6.25 25h4.166" stroke="#F65464" stroke-width="2" stroke-linecap="round"/>
  </svg>
</div>
      `,
    },
   
 
  ];

  constructor(private depotService: DepotServices, private cdr: ChangeDetectorRef, private agenceService: AgenceService) {}
  ngOnInit() {


    this.loadData();
    this.cdr.detectChanges();
  }
  loadData() {
    this.isLoading = true;
    this.depotService.get_operation_total_amount({}).subscribe({
      next: async (res) => {
        console.log('Total amount :', res?.data?.total_amount);
 
          console.log('Total amount :', res.data.total_amount);
          this.myServices[0].amount = res.data.total_amount;
          this.cdr.detectChanges();
     
           await  this.agenceService.get_total_activated_agents().subscribe({
            next: (res) => {
              console.log('Total activated agents :', res?.data?.total_agent);
              this.myServices[1].amount = res?.data?.total_agent;
              this.isLoading = false;
            
              this.cdr.detectChanges();
            },
            error: (error) => {
              console.error('Erreur lors du chargement des données:', error);
              this.isLoading = false;
              this.cdr.detectChanges();
            },
          });

        
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données:', error);
        // Garder les données mockées en cas d'erreur
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });


    this.agenceService.get_nb_operations_grouped_services().subscribe({
      next: (res) => {
        console.log('Total amount by zone :', res?.data);
        this.myServices[1].data = res?.data;
        // Calculer le nombre total d'opérations pour le deuxième service
        if (res?.data && Array.isArray(res.data)) {
          this.myServices[1].nb_operation = res.data.reduce((sum: number, item: any) => 
            sum + (item.nb_operation || item.value || 0), 0
          );
        }
        this.cdr.detectChanges();
      },
    });
    this.agenceService.get_total_amount_by_zone_by_agent({}).subscribe({
      next: (res) => {
        console.log('Total amount by zone :', res?.data);
        const network_data = res?.data?.map((item: any) => ({
          service: item.zone_name,
          nb_operation: item.total_amount,
        }));
        this.myServices[0].data = network_data;
        // Calculer le nombre total d'opérations pour le premier service
        if (network_data && network_data.length > 0) {
          this.myServices[0].nb_operation = network_data.reduce((sum: number, item: any) => 
            sum + (item.nb_operation || 0), 0
          );
        }
        this.cdr.detectChanges();
      },
    });
  }
}
