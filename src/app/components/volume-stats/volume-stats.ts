import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { ChartOptions, ChartType, ChartData } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-volume-stats',
  standalone: true,
  imports: [
    BaseChartDirective,
    CommonModule,
  ],
  templateUrl: './volume-stats.html',
  styleUrl: './volume-stats.css'
})
export class VolumeStats {
  @Input() data: { label: string; volume: number; service: number }[] = [];
  @Input() totalVolume: number = 0;
  @Input() totalService: number = 0;

  barChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  barChartOptions: ChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: false },
    },
  };
  barChartType: ChartType = 'bar';

  ngOnInit(): void {
    this.barChartData.labels = this.data.map(d => d.label);
    this.barChartData.datasets = [
      {
        label: 'Volume',
        data: this.data.map(d => d.volume),
        backgroundColor: '#3B82F6', // Bleu Tailwind
      },
      {
        label: 'Services',
        data: this.data.map(d => d.service),
        backgroundColor: '#10B981', // Vert Tailwind
      },
    ];
  }
}