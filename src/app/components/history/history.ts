import { CommonModule, DatePipe } from '@angular/common';
import { Component, Input, ChangeDetectorRef } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { EpassportService } from '../../pages/epassport/epassport-service';
import { currentUser } from '../../constants/state';
import { TablePagination } from '../table/table';
import { MatDialog } from '@angular/material/dialog';
import { DetailEpassport } from '../detail-epassport/detail-epassport';
import { Direction } from '@angular/cdk/bidi';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroEye } from '@ng-icons/heroicons/outline';
import { Skeleton } from '../skeleton/skeleton';
import { isTokenExpiredPayload } from '../../auth-guard';

interface HistoryEntry {
  type: string;
  recepteur: string;
  date: string;
  amount: number;
  icon: string;
  details?: string;
  safeIcon?: SafeHtml; // généré
}

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule, NgIconComponent, Skeleton, DatePipe],
  providers: [
    provideIcons({ heroEye })
  ],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class History {
  @Input() myHistoryData: HistoryEntry[] | null = null;

  data: any[] = [];
  safeIcon: SafeHtml | null = null;
  
  pagination: TablePagination = { page: 1, pageSize: 5, total: 0 };
  fetchedPagination: TablePagination = { page: 0, pageSize: 5, total: 0 };
  user: any = currentUser();
  isLoading: boolean = true;
  isError: boolean = false;
  errorMessage: string = '';

  constructor(
    private sanitizer: DomSanitizer,
    private epassportService: EpassportService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog
  ) {
    this.data = [];
  }
  
  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    const agentId = this.user?.agent?.id;


    // Charger les 5 derniers vouchers epassport de l'agent
    this.epassportService.get_vouchers_by_page({
      page: this.fetchedPagination.page,
      size: this.fetchedPagination.pageSize,
      agent_id:  agentId ?? null
    }).subscribe({
      next: (res) => {
        console.log('Vouchers epassport récupérés:', res);
        this.data = res?.data?.items || [];
        this.fetchedPagination.total = res?.data?.meta?.totalItems || res?.data?.length || this.data.length;
        this.isLoading = false;
        this.errorMessage = '';
        this.isError = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erreur lors du chargement des vouchers:', err);
        isTokenExpiredPayload(err);
        this.isLoading = false;
        this.isError = true;
        this.errorMessage = 'Erreur lors du chargement des transactions. Veuillez réessayer.';
        this.cdr.detectChanges();
      },
    });
  }
  
  // Formater le montant
  formatAmount(amount: number): string {
    return amount?.toLocaleString('fr-FR') || '0';
  }
  
  // Obtenir le statut formaté
  getStatusBadgeClass(status: string): string {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED':
      case 'CONSUMED':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'VALID':
      case 'PENDING':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'CANCELED':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  }
  
  // Obtenir le libellé du statut
  getStatusLabel(status: string): string {
    switch (status?.toUpperCase()) {
      case 'CONFIRMED':
        return 'Confirmé';
      case 'CONSUMED':
        return 'Consommé';
      case 'VALID':
        return 'Valide';
      case 'PENDING':
        return 'En attente';
      case 'CANCELED':
        return 'Annulé';
      default:
        return status || 'Inconnu';
    }
  }

  openDetails(data: any) {
    console.log('Opening details for:', data);
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    const dialogRef = this.dialog.open(DetailEpassport, {
      width: '80vw',
      maxWidth: '100vw',
      maxHeight: '90vh',
      data: {
        operation: data
      },
      direction: varDirection,
      autoFocus: false,
    });
  }


  trackByIndex(_i: number, _row: any) {
    return _row?.id || _row?.code || _i;
  }
}
