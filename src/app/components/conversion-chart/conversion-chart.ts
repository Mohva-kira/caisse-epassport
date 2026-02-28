import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, ChartConfiguration, ChartType, registerables } from 'chart.js';


@Component({
  selector: 'app-conversion-chart',
  imports: [CommonModule],
  templateUrl: './conversion-chart.html',
  styleUrl: './conversion-chart.css'
})
export class ConversionChart {
  @ViewChild('chartCanvas', { static: false }) chartCanvas!: ElementRef<HTMLCanvasElement>;
  
  private chart: Chart | null = null;
  
  volumeData = 1135;
  servicesData = 635;
  conversionRate = 56;
  growthRate = 12;

  ngOnInit(): void {
    console.log('ConversionChart initialized');
  }

  ngAfterViewInit(): void {
    console.log('AfterViewInit called');
    // Délai pour s'assurer que le DOM est prêt
    setTimeout(() => {
      this.createChart();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  private async createChart(): Promise<void> {
    console.log('Creating chart...');
    const { default: Chart } = await import('chart.js/auto');
    if (!this.chartCanvas?.nativeElement) {
      console.error('Canvas element not found');
      return;
    }

    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) {
      console.error('Canvas context not available');
      return;
    }

    console.log('Canvas context obtained:', ctx);

    const chartData = {
      labels: ['Volume', 'Services'],
      datasets: [{
        label: 'Données',
        data: [this.volumeData, this.servicesData],
        backgroundColor: [
          '#2563eb',
          '#10b981'
        ],
        borderColor: [
          '#1d4ed8',
          '#059669'
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }]
    };

    const options: ChartConfiguration['options'] = {
      responsive: true,
      maintainAspectRatio: false,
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
          displayColors: true,
          callbacks: {
            label: (context :any) => {
              return `${context.label}: ${context?.parsed.y.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(156, 163, 175, 0.2)'
          },
          ticks: {
            color: '#6b7280',
            callback: function(value) {
              return typeof value === 'number' ? value.toLocaleString() : value;
            }
          }
        },
        x: {
          grid: {
            display: false
          },
          ticks: {
            color: '#374151'
          }
        }
      }
    };

    try {
      this.chart = new Chart(ctx, {
        type: 'bar' as ChartType,
        data: chartData,
        options: options
      });
      console.log('Chart created successfully:', this.chart);
    } catch (error) {
      console.error('Error creating chart:', error);
    }
  }
}
