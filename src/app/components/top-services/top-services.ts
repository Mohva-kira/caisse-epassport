import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';

export interface ServiceData {
  rank: string;
  name: string;
  rate: string;
  value?: number; // Optional numeric value for the rate
}


@Component({
  selector: 'app-top-services',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './top-services.html',
  styleUrl: './top-services.css'
})
export class TopServices {
  @Input() services: ServiceData[] = [
    { rank: '1', name: 'Dépôt', rate: '85%', value: 85 },
    { rank: '2', name: 'Retrait', rate: '70%', value: 70 },
    { rank: '3', name: 'Factures', rate: '60%', value: 60 },
    { rank: '4', name: 'Cartes', rate: '50%', value: 50 }
  ];

  constructor() { }

  ngOnInit(): void {
    // If you need to process the input data
  }

  getProgressBarColor(index: number): string {
    switch(index) {
      case 0: return 'bg-blue-500';
      case 1: return 'bg-green-500';
      case 2: return 'bg-amber-500';
      default: return 'bg-purple-500';
    }
  }

  getProgressBorderColor(index: number): string {
    switch(index) {
      case 0: return 'border border-blue-500';
      case 1: return 'border border-green-500';
      case 2: return 'border border-amber-500';
      default: return 'border border-purple-500';
    }
  }

  getProgressTextColor(index: number): string {
    switch(index) {
      case 0: return 'text-blue-500';
      case 1: return 'text-green-500';
      case 2: return 'text-amber-500';
      default: return 'text-purple-500';
    }
  }
}
