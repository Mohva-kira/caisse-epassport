import { Component, AfterViewInit, ViewChild, ElementRef, Inject, PLATFORM_ID, OnDestroy, Input, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DepotServices } from '../../pages/depot/depot-services';
import { currentUser } from '../../constants/state';
@Component({
  selector: 'app-card-chart',
  imports: [],
  standalone: true,
  templateUrl: './card-chart.html',
  styleUrl: './card-chart.css'
})
export class CardChart implements AfterViewInit, OnDestroy {
  @ViewChild('cv') canvas!: ElementRef<HTMLCanvasElement>;

  @Input() labels: string[] = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil'];
  @Input() depots: number[] = [500000, 2201000, 1800000, 2000000, 2800000, 2600000, 2400000];
  @Input() retraits: number[] = [400000, 1000000, 1200000, 1600000, 2000000, 2221000, 2700000];

  private chart: any;
  private isBrowser: boolean;
  user: any = currentUser();
  isLoading: boolean = false;
  constructor(@Inject(PLATFORM_ID) platformId: Object, private depotService: DepotServices, private cdr: ChangeDetectorRef) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  start_date: string | null = (() => {
    const now = new Date();
    const firstDayPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return firstDayPrevMonth.toISOString();
  })();
  end_date: string | null = new Date().toISOString();

  async ngAfterViewInit() {
    if (!this.isBrowser) return;
    const { default: Chart } = await import('chart.js/auto');

    this.chart = new Chart(this.canvas.nativeElement, {
      type: 'line',
      data: {
        labels: this.labels,
        datasets: [
          {
            label: 'Dépôts',
            data: this.depots,
            borderColor: '#10B981',
            backgroundColor: '#10B981',
            fill: false,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 5
          },
            {
            label: 'Retraits',
            data: this.retraits,
            borderColor: '#EF4444',
            backgroundColor: '#EF4444',
            fill: false,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            display: true,
            labels: { usePointStyle: true }
          },
          tooltip: {
            callbacks: {
              label: ctx => {
                const v = ctx.parsed.y;
                return `${ctx.dataset.label}: ${v?.toLocaleString('fr-FR')} F`;
              }
            }
          }
        },
        scales: {
          y: {
            ticks: {
              callback: v => Number(v).toLocaleString('fr-FR')
            }
          }
        }
      }
    });
  }

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    this.depotService.get_dayly_statistics({
      agent_id: this.user?.agent?.id,
      service_id: null,
      start_date: this.start_date,
      end_date: this.end_date,
    }).subscribe({
      next: async (res) => {
        console.log('Dayly statistics fetched:', res);
 
      const { default: Chart } = await import('chart.js/auto');
        const findDepots = res?.data?.dataArr?.find((item: any) =>item.label === 'Dépôts');
        const findWithdrawals = res?.data?.dataArr?.find((item: any) => item.label === 'Retraits');
        this.labels = res?.data?.labels;
        this.depots = findDepots
        this.retraits = findWithdrawals;
        const recharge_cards = res?.data?.dataArr?.find((item: any) => item.label === 'Rechargements de cartes');
        const payments = res?.data?.dataArr?.find((item: any) => item.label === 'Paiements factures');
        const airtime = res?.data?.dataArr?.find((item: any) => item.label === 'Achats de crédit');
        const epassport = res?.data?.dataArr?.find((item: any) => item.label === 'Paiement passport');

        console.log('Paiements:', payments);
        console.log('Recharge de cartes:', recharge_cards);
        console.log('Depots:', findDepots);
        console.log('Retraits:', findWithdrawals);

        // Destroy existing chart before creating a new one
        if (this.chart) {
          this.chart.destroy();
        }

        this.chart = new Chart(this.canvas.nativeElement, {
          type: 'line',
          data: {
            labels: this.labels,
            datasets: [
              {
                label: 'Dépôts',
                data: findDepots?.data,
                borderColor: '#10B981',
                backgroundColor: '#10B981',
                fill: false,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 5
              },
                {
                label: 'Retraits',
                data: findWithdrawals?.data,
                borderColor: '#EF4444',
                backgroundColor: '#EF4444',
                fill: false,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 5
              },
              {
                label: 'Recharge de cartes',
                data: recharge_cards?.data,
                borderColor: '#0047FF',
                backgroundColor: '#0047FF',
                fill: false,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 5
              },
              {
                label: 'Paiements',
                data: payments?.data,
                borderColor: '#F79410',
                backgroundColor: '#F79410',
                fill: false,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 5
              },
              {
                label: 'Achat de crédit',
                data: airtime?.data,
                borderColor: '#004788',
                backgroundColor: '#004788',
                fill: false,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 5
              },
              {
                label: 'Paiement passport',
                data: epassport?.data,
                borderColor: '#EF4488',
                backgroundColor: '#EF4488',
                fill: false,
                tension: 0.4,
                pointRadius: 4,
                pointHoverRadius: 5
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
              legend: {
                display: true,
                labels: { usePointStyle: true }
              },
              tooltip: {
                callbacks: {
                  label: ctx => {
                    const v = ctx.parsed.y;
                    return `${ctx.dataset.label}: ${v?.toLocaleString('fr-FR')} F`;
                  }
                }
              }
            },
            scales: {
              y: {
                ticks: {
                  callback: v => Number(v).toLocaleString('fr-FR')
                }
              }
            }
          }
        });

        this.cdr.detectChanges();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching dayly statistics:', err);
        this.cdr.detectChanges();
        this.isLoading = false;
        }
    });
  }
  ngOnDestroy() {
    if (this.chart) this.chart.destroy();
  }
}