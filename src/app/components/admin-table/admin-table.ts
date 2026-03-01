import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, computed, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgIcon, NgIconComponent, provideIcons } from '@ng-icons/core';
import { 
  heroEye, 
  heroPencil, 
  heroTrash, 
  heroArrowDownTray, 
  heroMinusCircle,
  heroCheckCircle,
  heroPrinter,
  heroArrowPath,
  heroXMark
} from '@ng-icons/heroicons/outline';
import { ionKey, ionSettings, ionSettingsOutline } from '@ng-icons/ionicons';
import { MatDialogClose } from "@angular/material/dialog";
import { MatTooltipModule } from '@angular/material/tooltip';
import { ToastService } from '../toast-component/toats-service';
import { firstValueFrom, isObservable } from 'rxjs';
import { TableAction, TableColumn, TableFilter, TablePagination } from '../table/table';

@Component({
  selector: 'app-admin-table',
  standalone: true,
  imports: [CommonModule, NgIconComponent, MatDialogClose, MatTooltipModule],
  providers: [
    provideIcons({ 
      heroEye, 
      heroPencil, 
      heroTrash, 
      heroArrowDownTray, 
      heroMinusCircle,
      heroCheckCircle,
      ionKey,
      ionSettingsOutline,
      heroPrinter,
      heroArrowPath,
      heroXMark
    }) 
  ],
  templateUrl: './admin-table.html',
  styleUrl: './admin-table.css'
})
export class AdminTable {
  @Input() columns: TableColumn[] = [];
  @Input() filters: TableFilter[] = [];
  @Input() actions: TableAction[] = [];
  @Input() pagination!: any;
  @Input() loading = false;
  @Input() pendingVoucherIds: Set<number> = new Set();
  
  private _data: any[] = [];
  @Input() set data(value: any[]) {
    this._data = value || [];
    this.rawData.set(this._data);
    this.applyPagination();
  }
  get data(): any[] {
    return this._data;
  }
  
  constructor(
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  @Output() filterChange = new EventEmitter<Record<string, any>>();
  @Output() pageChange = new EventEmitter<{ page: number; pageSize: number }>();
  @Output() sortChange = new EventEmitter<{ key: string; dir: 'asc' | 'desc' }>();
  @Output() action = new EventEmitter<{ actionId: string; row: any }>();
  
  @Output() pageChanges = new EventEmitter<{ page: number; pageSize: number }>();
  filterState: Record<string, any> = {};
  sortKey: string | null = null;
  sortDir: 'asc' | 'desc' = 'asc';
  isExporting = false;
  filtersValues: any = {};
  private rawData = signal<any[]>([]);
  
  private processed = computed(() => {
    let rows = [...this.rawData()];
  
    // Filtre (gère customizer.name, items[0].label, etc.)
    rows = rows.filter(r =>
      Object.entries(this.filterState).every(([k, v]) => {
        if (v == null || v === '') return true;
        const val = this.getValueByPath(r, k);
        if (val === null || val === undefined) return false;
  
        const cell = (Array.isArray(val)
          ? val.join(' ')
          : typeof val === 'object'
            ? JSON.stringify(val)
            : String(val)
        ).toLowerCase();
  
        return cell.includes(String(v).toLowerCase());
      })
    );
  
    // Tri (gère clés imbriquées)
    if (this.sortKey) {
      const k = this.sortKey;
      const dir = this.sortDir;
      rows.sort((a, b) => {
        const va = this.getValueByPath(a, k);
        const vb = this.getValueByPath(b, k);
  
        if (va == null && vb == null) return 0;
        if (va == null) return dir === 'asc' ? -1 : 1;
        if (vb == null) return dir === 'asc' ? 1 : -1;
  
        if (typeof va === 'number' && typeof vb === 'number')
          return dir === 'asc' ? va - vb : vb - va;
  
        const sa = typeof va === 'string' ? va : Array.isArray(va) ? va.join(' ') : JSON.stringify(va);
        const sb = typeof vb === 'string' ? vb : Array.isArray(vb) ? vb.join(' ') : JSON.stringify(vb);
  
        const cmp = String(sa).localeCompare(String(sb), undefined, { numeric: true, sensitivity: 'base' });
        return dir === 'asc' ? cmp : -cmp;
      });
    }
  
    return rows;
  });
  
  // Helper: accès aux valeurs imbriquées
  private getValueByPath(obj: any, path: string): any {
    if (!obj || !path) return undefined;
    const tokens = path
      .replace(/\[(\w+)\]/g, '.$1') // [0] -> .0
      .replace(/^\./, '')
      .split('.');
  
    let cur = obj;
    for (const t of tokens) {
      if (cur == null) return undefined;
      cur = cur[t as keyof typeof cur];
    }
    return cur;
  }

  pagedData: any[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.rawData.set(this.data || []);
    }
  }

  onFilterChange(key: string, value: any) {
    this.filterState[key] = value;
    this.filterChange.emit({ ...this.filterState });
    this.applyPagination(true);
  }

  toggleSort(col: TableColumn) {
    if (!col.sortable) return;
    if (this.sortKey !== col.key) {
      this.sortKey = col.key;
      this.sortDir = 'asc';
    } else {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    }
    this.sortChange.emit({ key: this.sortKey, dir: this.sortDir });
    this.applyPagination();
  }

  private getNested(obj: any, path: string) {
    if (!obj || !path) return undefined;
    return path.replace(/\[(\w+)\]/g, '.$1').split('.').reduce((o: any, k: string) => (o ? o[k] : undefined), obj);
  }
  
  async exportExcelClient(type: any) {
    if (!this.data || !this.data.length) {
      this.toastService.show('Aucune donnée à exporter.', 'info');
      return;
    }
  
    this.isExporting = true;
    this.cdr.detectChanges();
  
    try {
      const res: any = this.data;
      console.log('Données à exporter:', res);
      const dataExport: any[] = res || [];
  
      if (!dataExport.length) {
        this.toastService.show('Aucune donnée trouvée pour l\'export.', 'info');
        return;
      }

      // Construire un tableau plat (adapter les champs souhaités)
      const exportData = dataExport.map((item: any) => {
        const row: any = {};
        this.columns.forEach(col => {
          const val = this.getNested(item, col.key);
          row[col.label || col.key] = val;
        });
        return row;
      });

      const pathname = window.location.pathname;
  
      const filenameBase = `epassport_data_${pathname}_${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}`;
  
      switch (type?.value) {
        case 'excel': {
          const XLSX = await import('xlsx');
          const ws = XLSX.utils.json_to_sheet(exportData);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Vouchers');
          XLSX.writeFile(wb, `${filenameBase}.xlsx`);
          this.toastService.show('Export Excel généré.', 'success');
          break;
        }
  
        case 'pdf': {
          const jsPDFModule = await import('jspdf');
          const autoTable = (await import('jspdf-autotable')).default; 
          await import('jspdf-autotable');
          const { jsPDF } = jsPDFModule as any;
  
          const doc = new jsPDF();
  
          const headers = Object.keys(exportData[0]);
          const body = exportData.map((row: any) => headers.map(h => (row[h] != null ? String(row[h]) : '')));
          
          autoTable(doc, {
            head: [headers],
            body,
            styles: { fontSize: 8 },
            margin: { top: 10 }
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
          const XLSX = await import('xlsx');
          const ws = XLSX.utils.json_to_sheet(exportData);
          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'Vouchers');
          XLSX.writeFile(wb, `${filenameBase}.xlsx`);
          this.toastService.show('Format non reconnu. Export Excel généré par défaut.', 'warning');
          break;
        }
      }
    } catch (err) {
      console.error('Erreur lors de l\'export:', err);
      this.toastService.show('Erreur lors de l\'export.', 'error');
    } finally {
      this.isExporting = false;
      this.cdr.detectChanges();
    }
  }

  applyPagination(resetPage = false) {
    console.log('Applying pagination...', this.pagination, 'Reset page:', resetPage);
    const list = this.processed();
  
    if (!this.pagination) {
      this.pagedData = list;
      return;
    }
    if (resetPage) this.pagination.page = 1;
  
    if (this.pagination.pageSize <= 0) this.pagination.pageSize = 10;
    if (this.pagination.page <= 0) this.pagination.page = 1;

    const shouldEmit = resetPage || (this.pagination.pageAndSize !== this.data.length);
    if (shouldEmit) {
      const payload = { page: this.pagination.page, pageSize: this.pagination.pageSize };

      const start = (this.pagination.page - 1) * this.pagination.pageSize;
      this.pagedData = list.slice(start, start + this.pagination.pageSize);
      return;
    }

    this.pagination.total = list.length;
    const start = (this.pagination.page - 1) * this.pagination.pageSize;
    console.log('Total items after filtering:', list);
    this.pagedData = list.slice(start, start + this.pagination.pageSize);
    console.log('Paged data updated:', this.pagedData);
    this.cdr?.detectChanges();
  }

  goTo(page: number) {
    if (!this.pagination) return;
    const max = Math.ceil(this.pagination.total / this.pagination.pageSize) || 1;
    const p = Math.min(Math.max(1, page), max);
    if (p !== this.pagination.page) {
      this.pagination.page = p;
      const payload = { page: p, pageSize: this.pagination.pageSize };
      this.pageChange.emit(payload);
      this.pageChanges.emit(payload);
      
      const isClientSidePagination = this.data.length >= this.pagination.total;
      if (isClientSidePagination) {
        this.applyPagination();
      }
    }
  }

  formatCell(col: TableColumn, row: any): string {
    const val = this.getNestedValue(row, col.key);
    if (col.render) return col.render(val, row);
    if (val == null) return '';
    
    // Si la valeur est déjà du HTML, la retourner telle quelle
    if (typeof val === 'string' && val.trim().startsWith('<')) {
      return val;
    }
    
    // Badge colorisé pour le statut
    if (col.key === 'activate' || col.key === 'isAuthentic' || col.key === 'isActive' || col.key === 'active' ) {
      const status = val;
      let classes = 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ';
      let displayText = '';
      
      switch (status) {
        case true:
        case 'valide':
        case 'SUCCES':
        case 1:
          classes += 'bg-green-100 text-green-700 border-green-300';
          displayText = col.key === 'isAuthentic' ? 'Auhtentique' : 'Actif';
          break;
        case 'en attente':
        case 'WAITING':
        case 'warning':
          classes += 'bg-amber-100 text-amber-700 border-amber-300';
          displayText = 'En attente';
          break;
        case false:
        case 'FAILED':
        case 'CANCELED':
        case 'failed':
        case 'error':
        case 0:
          classes += 'bg-red-100 text-red-700 border-red-300';
          displayText = col.key === 'isAuthentic' ? 'Non authentique' : 'Inactif';
          break;
        default:
          classes += 'bg-gray-100 text-gray-600 border-gray-300';
          displayText = val?.toString() || 'Non défini';
      }
      
      return `<span class="${classes}">${displayText}</span>`;
    }

    if(col.key === "status" || col.key === 'isAuthentic'){
      const statusStr = typeof val === 'string' ? val.toLowerCase() : String(val).toLowerCase();
      let classes = 'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ';
      let displayText = '';
      
      switch (statusStr) {
        case 'succes':
        case 'CONFIRMED':
        case 'confirmed':
        case 'success':
          classes += 'bg-green-100 text-green-700 border-green-300';
          displayText = 'Succès';
          break;
        case 'waiting':
        case 'en attente':
          classes += 'bg-amber-100 text-amber-700 border-amber-300';
          displayText = 'En attente';
          break;
        case 'valide':
          classes += 'bg-amber-100 text-amber-700 border-amber-300';
          displayText = 'Valider';
          break;
        case 'canceled':
        case 'annulé':
          classes += 'bg-red-100 text-red-700 border-red-300';
          displayText = 'Annulé';
          break;
        case 'failed':
        case 'NOT_GENERATED':
        case 'echoué':
        case 'échec':
          classes += 'bg-red-100 text-red-700 border-red-300';
          displayText = 'Echoué';
          break;
        default:
          classes += 'bg-gray-100 text-gray-600 border-gray-300';
          displayText = val?.toString() || 'Non défini';
      }
      
      return `<span class="${classes}">${displayText}</span>`;
    }

    if(col.format === 'date') {
      const date = new Date(val);
      if (isNaN(date.getTime())) return val?.toString() || '';
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    }
    if(col.format === 'currency') {
      const num = Number(val);
      if (isNaN(num)) return val?.toString() || '';
      return num.toLocaleString('fr-FR', { style: 'currency', currency: 'XOF' });
    }
    if(col.format === 'number') {
      const num = Number(val);
      if (isNaN(num)) return val?.toString() || '';
      return num.toLocaleString('fr-FR');
    }
    if(col.format === 'activate') {
      return val?.toString() || '';
    }

    return val?.toString() || '';
  }

  private getNestedValue(obj: any, path: string): any {
    if (!obj || !path) return null;
    
    return path.split('.').reduce((current, key) => {
      return current?.[key];
    }, obj);
  }

  doAction(a: TableAction, row: any) {
    this.action.emit({ actionId: a.id, row });
  }

  getStatusColor(status: any): string {
    switch (status) {
      case 'CONFIRMED':
      case 'confirmed':
      case 'success':
      case true:
        return 'green';
      case 'warning':
        return 'orange';
      case 'error':
      case false:
        return 'red';
      default:
        return 'gray';
    }
  }

  shouldShowAction(action: TableAction, row: any): boolean {
    const status = row['status'];
    const actionId = action.id.toLowerCase();

    if (actionId === 'regenerer') {
      return status === 'NOT_GENERATED' || status === 'NOT_CREATED';
    }

    if (actionId === 'imprimer') {
      return status === 'confirmed' || status === 'CONFIRMED' || status === 'valid' || status === 'valide';
    }

    if (actionId === 'confirm-cancel') {
      // Afficher seulement si le voucher est dans la liste des vouchers en attente
      const voucherId = row['id'];
      if (voucherId == null) return false;
      // Convertir en nombre pour la comparaison
      const numId = Number(voucherId);
      const isPending = !isNaN(numId) && this.pendingVoucherIds.has(numId);
      console.log('Checking confirm-cancel for voucher:', voucherId, 'isPending:', isPending, 'pendingIds:', Array.from(this.pendingVoucherIds));
      return isPending;
    }

    return true;
  }

  getActionIcon(actionId: string, row: any): string {
    actionId = actionId.toLowerCase();
    if(actionId === 'delete' || actionId === 'suppr'){ 
      const isActive = row['activate'] === true || row['activate'] === 'valide' || row['activate'] === 'success' || row['activate'] === 1;
      actionId =  isActive ? 'active' : 'delete';
    }

    if(actionId === 'imprimer'){
      const isConfirmed = row['status'] === 'confirmed' || row['status'] === 'CONFIRMED' || row['status'] === 'valid' || row['status'] === 'valide';
      actionId =  isConfirmed ? 'confirmed' : 'imprimer';
    }

    if(row['status'] === 'NOT_GENERATED' || row['status'] === 'NOT_CREATED'){
      actionId = 'regenerer';
    }else if(row['status'] === 'CANCELED'){
      actionId = 'cancel';
    }

    const iconMap: { [key: string]: string } = {
      'voir': 'heroEye',
      'view': 'heroEye',
      'edit': 'heroPencil',
      'modifier': 'heroPencil',
      'access': 'ionKey',
      'key': 'ionKey',
      'suppr': 'heroTrash',
      'delete': 'heroMinusCircle',
      'active': 'heroCheckCircle',
      'settings': 'ionSettingsOutline',
      'parametre': 'ionSettingsOutline',
      'suppression': 'heroTrash',
      'download': 'heroArrowDownTray',
      'telecharger': 'heroArrowDownTray',
      'imprimer': 'heroPrinter',
      'confirmed': 'heroPrinter',
      'regenerer': 'heroArrowPath',
      'cancel': 'heroXMark',
      'confirm-cancel': 'heroCheckCircle'
    };
    
    return iconMap[actionId] || '';
  }

  pages(): number[] {
    const totalPages = Math.ceil(this.pagination.total / this.pagination.pageSize);
    const currentPage = this.pagination.page;
    const pages: number[] = [];
  
    if (currentPage > 3) {
      pages.push(1, 2);
      if (currentPage > 4) {
        pages.push(-1);
      }
    }
  
    for (let i = Math.max(1, currentPage - 2); i <= Math.min(totalPages, currentPage + 2); i++) {
      pages.push(i);
    }
  
    if (currentPage < totalPages - 2) {
      if (currentPage < totalPages - 3) {
        pages.push(-1);
      }
      pages.push(totalPages - 1, totalPages);
    }
  
    return pages;
  }

  calculateMin(a: number, b: number): number {
    return Math.min(a, b);
  }

  getTotalPages(): number {
    if (!this.pagination || this.pagination.pageSize <= 0) return 1;
    return Math.ceil(this.pagination.total / this.pagination.pageSize) || 1;
  }
}
