import { CommonModule } from '@angular/common';
import { Component, Input, ChangeDetectionStrategy, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';


export interface CardServiceData {
  title: string;
  description?: string;
  icon?: string;          // HTML string (SVG)
  amount?: number;
  count?: number;
  nb_operation?: number;  // Nombre d'opérations
  data?: Array<{         // Données détaillées
    service?: string;
    zone_name?: string;
    name?: string;
    nb_operation?: number;
    total_amount?: number;
    value?: number;
  }>;
}

@Component({
  selector: 'app-card-service-admin',
  imports: [
    CommonModule
  ],
  templateUrl: './card-service-admin.html',
  styleUrl: './card-service-admin.css'
})
export class CardServiceAdmin {
 safeIcon: SafeHtml | null = null;

  @Input() data!: any;


  constructor(
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.safeIcon = this.data?.icon
        ? this.sanitizer.bypassSecurityTrustHtml(this.data.icon)
        : null;
      // Forcer la détection de changement
      this.cdr.detectChanges();
      this.cdr.markForCheck();
    }
  }

  // Formater le montant comme dans card-service
  formatAmount(amount: any | undefined): string {
    if (amount === undefined || amount === null) {
      return '0';
    }
    const myAmount = +amount;
    return myAmount.toLocaleString('fr');
  }

  // Obtenir le nombre total d'opérations
  getTotalOperations(): number {
    if (this.data?.nb_operation !== undefined) {
      return this.data.nb_operation;
    }
    if (this.data?.count !== undefined) {
      return this.data.count;
    }
    // Calculer depuis les données détaillées si disponible
    if (this.data?.data && Array.isArray(this.data.data)) {
      return this.data.data.reduce((sum: number, item: any) => {
        return sum + (item.nb_operation || item.value || 0);
      }, 0);
    }
    return 0;
  }
  
}
