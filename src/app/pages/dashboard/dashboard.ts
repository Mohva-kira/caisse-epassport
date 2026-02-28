import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';

import { CardService } from '../../components/card-service/card-service';

import { MyAccount } from '../../components/my-account/my-account';
import { History } from '../../components/history/history';
import { CardChart } from '../../components/card-chart/card-chart';
import { Service, StateService } from '../../services/state-service';
import { ServicesService } from '../../services/services-service';

import { Subscription } from 'rxjs';
import { currentUser, setCurrentService } from '../../constants/state';
import { AccountService } from '../../services/account-service';
import { NgIconComponent } from '@ng-icons/core';
import { CardSkeleton } from '../../components/card-skeleton/card-skeleton';
import { isTokenExpiredPayload } from '../../auth-guard';
import { EpassportService } from '../epassport/epassport-service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CardService,
    MyAccount,
    History,
    CardChart,
    NgIconComponent,
    CardSkeleton,
    DatePipe,
  ],

  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnDestroy {
  user: any = currentUser();
  services: Service[] = [];
  isLoading: boolean = true;
  count: number = 0;
  currentDate: Date = new Date();
  
  // Statistiques epassport
  totalVouchersToday: number = 0;
  totalAmountToday: number = 0;
  totalVouchersWeek: number = 0;
  totalAmountWeek: number = 0;
  pendingVouchers: number = 0;
  
  private subscription = new Subscription();
  
  constructor(
    private stateService: StateService,
    private servicesService: ServicesService,
    private accountService: AccountService,
    private cdr: ChangeDetectorRef,
    private epassportService: EpassportService
  ) {}
  
  // Méthode pour obtenir le message de salutation selon l'heure
  getGreeting(): string {
    const hour = this.currentDate.getHours();
    if (hour < 12) {
      return 'Bonjour';
    } else if (hour < 18) {
      return 'Bon après-midi';
    } else {
      return 'Bonsoir';
    }
  }
  
  // Méthode pour obtenir le nom complet de l'agent
  getAgentName(): string {
    if (this.user?.agent?.firstname && this.user?.agent?.lastname) {
      return `${this.user.agent.firstname} ${this.user.agent.lastname}`;
    }
    return this.user?.agent?.firstname || this.user?.agent?.lastname || 'Agent';
  }
  
  // Méthode pour formater la date en français
  getFormattedDate(): string {
    return this.currentDate.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
  
  // Méthode pour formater les montants
  formatAmount(amount: number): string {
    return amount.toLocaleString('fr-FR');
  }

  ngOnInit() {
    console.log('Current user in dashboard:', this.user);
    
    this.subscription.add(
      this.stateService.services$.subscribe((services) => {
        // Filtrer uniquement les services EPASS
        this.services = services
          .filter((service) => service.service.name === 'EPASS')
          .map((service) => ({
            ...service,
            path: this.getSidebarPath(service.service.name),
          }));

        console.log('Services EPASS mis à jour:', this.services);
        this.cdr.detectChanges();
        this.cdr.markForCheck();
      })
    );
    
    // Charger les données
    this.loadData();
    this.loadEpassportStatistics();
  }
  
  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
  
  // Charger les statistiques epassport
  loadEpassportStatistics() {
    const agentId = this.user?.agent?.id;
    if (!agentId) return;
    
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    
    const startOfWeek = new Date(today);
    const dayOfWeek = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Lundi
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);
    
    const todayStr = startOfDay.toISOString().split('T')[0];
    const weekStartStr = startOfWeek.toISOString().split('T')[0];
    const todayEndStr = new Date().toISOString().split('T')[0];
    
    // Récupérer les vouchers d'aujourd'hui
    this.epassportService.get_vouchers_by_page({
      page: 0,
      size: 1000,
      agent_id: agentId,
      start_date: todayStr,
      end_date: todayEndStr
    }).subscribe({
      next: (response) => {
        const todayVouchers = response.data?.items || [];
        this.totalVouchersToday = todayVouchers.length;
        this.totalAmountToday = todayVouchers.reduce((sum: number, v: any) => 
          sum + (v.param_agent?.price || 0), 0
        );
        this.pendingVouchers = todayVouchers.filter((v: any) => 
          v.status === 'VALID' || v.status === 'PENDING'
        ).length;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors du chargement des statistiques du jour:', err);
      }
    });
    
    // Récupérer les vouchers de la semaine
    this.epassportService.get_vouchers_by_page({
      page: 0,
      size: 1000,
      agent_id: agentId,
      start_date: weekStartStr,
      end_date: todayEndStr
    }).subscribe({
      next: (response) => {
        const weekVouchers = response.data?.items || [];
        this.totalVouchersWeek = weekVouchers.length;
        this.totalAmountWeek = weekVouchers.reduce((sum: number, v: any) => 
          sum + (v.param_agent?.price || 0), 0
        );
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors du chargement des statistiques de la semaine:', err);
      }
    });
  }

  private getSidebarPath(serviceName: string): string {
    // Pour le contexte epassport, retourner directement le chemin EPASS
    if (serviceName === 'EPASS') {
      return '/operations/epassport';
    }
    return '/operations/epassport'; // Par défaut pour epassport
  }


  loadData() {
    this.isLoading = true;
    const agentId = this.user?.agent?.id;
    
    if (!agentId) {
      this.isLoading = false;
      return;
    }

    this.servicesService.get_services(agentId).subscribe({
      next: (services) => {
        console.log('Services fetched:', services);
        this.isLoading = false;

        this.stateService.setServices(services?.data || []);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        isTokenExpiredPayload(err);
        console.error('Error fetching services:', err);
        if (this.count < 3) {
          this.count++;
          setTimeout(() => this.loadData(), 1000);
        }
        this.cdr.detectChanges();
      },
    });
  }
}
