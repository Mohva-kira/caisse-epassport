import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableAction, TableColumn } from '../table/table';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { ionEye, ionPencil, ionTrash } from '@ng-icons/ionicons';
import { DownloadService } from './download-service';

interface User {
  id: number;
  name: string;
  username?: string;
  email: string;
  role: string;
  status: string;
  avatar: string;
  createdAt: Date;
  selected?: boolean;
}

@Component({
  selector: 'app-admin-table',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIconComponent],
  providers: [provideIcons({ionTrash, ionEye, ionPencil})],
  templateUrl: './admin-table.html',
  styleUrl: './admin-table.css'
})
export class AdminTable implements OnInit, OnChanges {
  @Input() columns: any[] = [];
  @Input() data: any[] = [];
  @Input() filters: any = {};
  @Input() pagination: any = { page: 1, pageSize: 10, total: 0 };
  @Input() actions: any[] = [];
  
  @Output() action = new EventEmitter<{ action: string; item: any }>();
  @Output() pageChange = new EventEmitter<{ page: number; pageSize: number }>();
  

  filteredData: any[] = [];
  paginatedData: any[] = [];
  selectAll = false;
  searchTerm = '';
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  constructor(private donwloadService: DownloadService) {}

  ngOnInit(): void {
    this.initializeData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] || changes['filters'] || changes['columns']) {
      this.initializeData();
    }
  }

  getActionIcon(actionId: string): string {
    const iconMap: { [key: string]: string } = {
      view: 'ionEye',
      edit: 'ionPencil',
      delete: 'ionTrash'
    };
    return iconMap[actionId] || 'ionEye'; // Icône par défaut
  }


  private initializeData(): void {
    this.filteredData = [...this.data];
    this.filterData();
    this.updatePagination();
  }

  // Filtrage des données
  filterData(): void {
    let filtered = [...this.data];

    // Filtrage par recherche
    if (this.searchTerm) {
      filtered = filtered.filter(item =>
        this.searchInItem(item, this.searchTerm.toLowerCase())
      );
    }

    // Filtrage par statut
    if (this.filters?.status) {
      filtered = filtered.filter(item => 
        this.getNestedValue(item, 'status') === this.filters.status
      );
    }

    // Filtrage par rôle
    if (this.filters?.role) {
      filtered = filtered.filter(item => 
        this.getNestedValue(item, 'role') === this.filters.role
      );
    }

    this.filteredData = filtered;
    this.pagination.total = filtered.length;
    this.pagination.page = 1; // Reset à la première page
    this.updatePagination();
  }

  // Recherche dans un objet
  private searchInItem(item: any, searchTerm: string): boolean {
    // Rechercher dans les colonnes définies (pour gérer les clés imbriquées)
    if (this.columns && this.columns.length > 0) {
      for (const col of this.columns) {
        if (col.key) {
          const value = this.getNestedValue(item, col.key);
          if (value !== null && value !== undefined) {
            const strValue = String(value).toLowerCase();
            if (strValue.includes(searchTerm)) {
              return true;
            }
          }
        }
      }
    }
    
    // Recherche récursive dans toutes les propriétés de l'objet
    return this.searchRecursive(item, searchTerm);
  }

  // Recherche récursive dans un objet
  private searchRecursive(obj: any, searchTerm: string): boolean {
    if (obj === null || obj === undefined) {
      return false;
    }

    // Si c'est un tableau, rechercher dans chaque élément
    if (Array.isArray(obj)) {
      return obj.some(item => this.searchRecursive(item, searchTerm));
    }

    // Si c'est un objet, rechercher dans toutes les propriétés
    if (typeof obj === 'object') {
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          const value = obj[key];
          
          // Si c'est une chaîne, rechercher dedans
          if (typeof value === 'string' && value.toLowerCase().includes(searchTerm)) {
            return true;
          }
          
          // Si c'est un nombre, convertir en chaîne et rechercher
          if (typeof value === 'number' && value.toString().toLowerCase().includes(searchTerm)) {
            return true;
          }
          
          // Si c'est un objet ou un tableau, rechercher récursivement
          if (typeof value === 'object' && this.searchRecursive(value, searchTerm)) {
            return true;
          }
        }
      }
    }

    return false;
  }


  getDownloadableFile(data: any) {
    this.donwloadService.getDownloadableFiles(data).subscribe({
      next: (response) => {
        console.log('Fichier récupéré avec succès:', response);
        // Gérer le téléchargement du fichier ici
        const link = document.createElement('a');
        link.href = response.fileUrl; // Assurez-vous que la réponse contient l'URL du fichier
        link.download = data.filename;
        return link.download
      },
      error: (error) => {
        console.error('Erreur lors de la récupération du fichier:', error);
        // Gérer l'erreur, par exemple en affichant un message à l'utilisateur
      }
    });
  }
  // Obtenir une valeur imbriquée
  getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  // Tri des données
  sortBy(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.filteredData.sort((a, b) => {
      const aValue = this.getNestedValue(a, column);
      const bValue = this.getNestedValue(b, column);

      let comparison = 0;
      if (aValue < bValue) {
        comparison = -1;
      } else if (aValue > bValue) {
        comparison = 1;
      }

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });

    this.updatePagination();
  }

  // Gestion de la sélection
  toggleSelectAll(): void {
    this.paginatedData.forEach(item => item.selected = this.selectAll);
  }

  // Classes CSS pour les badges
  getBadgeClass(type: string, value: string): string {
    if (type === 'status') {
      switch (value) {
        case 'Actif': return 'bg-green-100 text-green-800';
        case 'Inactif': return 'bg-gray-100 text-gray-800';
        case 'Suspendu': return 'bg-red-100 text-red-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    }
    if (type === 'role') {
      switch (value) {
        case 'Admin': return 'bg-red-100 text-red-800';
        case 'Modérateur': return 'bg-yellow-100 text-yellow-800';
        case 'Utilisateur': return 'bg-blue-100 text-blue-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    }
    if (type === 'type') {
      switch (value) {
        case 'depot': return 'bg-purple-100 text-purple-800';
        case 'Transfert d\'argent': return 'bg-blue-100 text-blue-800';
        case 'Transfert international': return 'bg-green-100 text-green-800';
        default: return 'bg-gray-100 text-gray-800';
      }
    }
    return 'bg-blue-100 text-blue-800';
  }

  // Actions visibles
  getVisibleActions(item: any): any[] {
    return this.actions.filter(action => 
      !action.visible || action.visible(item)
    );
  }

  // Émettre une action
  onAction(actionKey: string, item: any): void {
    this.action.emit({ action: actionKey, item });
  }

  // Pagination
  updatePagination(): void {
    const start = (this.pagination.page - 1) * this.pagination.pageSize;
    const end = start + this.pagination.pageSize;
    this.paginatedData = this.filteredData.slice(start, end);
  }

  previousPage(): void {
    if (this.pagination.page > 1) {
      this.pagination.page--;
      this.updatePagination();
      this.pageChange.emit({ page: this.pagination.page, pageSize: this.pagination.pageSize } );
    }
  }

  nextPage(): void {
    if (this.pagination.page < this.getTotalPages()) {
      this.pagination.page++;
      this.updatePagination();
      this.pageChange.emit({ page: this.pagination.page, pageSize: this.pagination.pageSize  });
    }
  }

  goToPage(page: number): void {
    this.pagination.page = page;
    this.updatePagination();
    this.pageChange.emit({ page: this.pagination.page, pageSize: this.pagination.pageSize  });
  }

  getTotalPages(): number {
    return Math.ceil(this.pagination.total / this.pagination.pageSize);
  }

  getPageNumbers(): number[] {
    const totalPages = this.getTotalPages();
    const pages: number[] = [];
    const start = Math.max(1, this.pagination.page - 2);
    const end = Math.min(totalPages, this.pagination.page + 2);
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  getStartIndex(): number {
    return (this.pagination.page - 1) * this.pagination.pageSize + 1;
  }
 // Améliorer la méthode getStatusClasses
  getStatusClasses(status: string): string {
    const baseClasses = 'inline-flex px-2 py-1 text-xs font-semibold rounded-full';
    
    switch (status) {
      case 'WAITING':
      case 'en_attente':
      case 'processing':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      
      case 'SUCCES':
      case 'Actif':
      case 'completed':
        return `${baseClasses} bg-green-100 text-green-800`;
      
      case 'CANCELED':
      case 'Inactif':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      
      case 'FAILED':
      case 'failed':
      case 'error':
        return `${baseClasses} bg-red-100 text-red-800`;
      
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  }
  
  formatCell(col: any, row: any): string {
    // Utiliser getNestedValue au lieu d'accès direct
    const val = this.getNestedValue(row, col.key);
  
    if (val === null || val === undefined) {
      return col.defaultValue || '-';
    }
  
    if (col.key === 'status') {
      const classes = this.getStatusClasses(val);
      let statusText = '';
      switch (val) {
        case 'WAITING':
          statusText = 'En attente';
          break;
        case 'SUCCES':
          statusText = 'Succès';
          break;
        case 'CANCELED':
          statusText = 'Annulé';
          break;
        case 'FAILED':
          statusText = 'Échec';
          break;
        default:
          statusText = val;
      }
      return `<span class="${classes}">${statusText}</span>`;
    }
  
    if (col.key === 'activate') {
      let myValue = val === true ? 'Actif' : 'Inactif';
      const classes = this.getStatusClasses(myValue);
      let statusText = '';
      switch (val) {
        case true:
          statusText = 'Actif';
          break;
        case false:
          statusText = 'Inactif';
          break;
      }
      return `<span class="${classes}">${statusText}</span>`;
    }
  
    // Support pour les types de colonnes étendus
    switch (col.format || col.type) {
      case 'number':
        return Number(val).toLocaleString('fr-FR');
      
      case 'currency':
        return Number(val).toLocaleString('fr-FR') + ' F';
      
      case 'date':
        return new Date(val).toLocaleDateString('fr-FR');
      
      case 'datetime':
        return new Date(val).toLocaleString('fr-FR');
      
      case 'percentage':
        return `${val}%`;
      
      case 'boolean':
        return val ? 'Oui' : 'Non';
      
      case 'array':
        return Array.isArray(val) ? val.join(', ') : val;
      
      case 'truncate':
        const maxLength = col.maxLength || 50;
        const strVal = String(val);
        return strVal.length > maxLength ? 
          `${strVal.substring(0, maxLength)}...` : strVal;
      
      case 'badge':
        const badgeClasses = this.getBadgeClasses(col.key, val);
        return `<span class="${badgeClasses}">${val}</span>`;
  
      case 'logo':
        const imageUrl = this.getDownloadableFile(val);
        console.log('Image URL:', imageUrl);
        return `<img src="${imageUrl}" alt="Logo" class="h-10 w-10 rounded-full object-cover border">`;
  
      default:
        return String(val);
    }
  }
    // Nouvelle méthode pour les classes de badge génériques
    getBadgeClasses(type: string, value: any): string {
      const baseClasses = 'inline-flex px-2 py-1 text-xs font-semibold rounded-full';
      
      if (type === 'status') {
        return this.getStatusClasses(value);
      }
      
          
      if (type === 'activate') {
         let myvalue =  value === true ? 'SUCCES' : 'CANCELED';
        return this.getStatusClasses(myvalue);
      }
      if (type === 'role') {
        switch (value) {
          case 'Admin': 
            return `${baseClasses} bg-red-100 text-red-800`;
          case 'Modérateur': 
            return `${baseClasses} bg-yellow-100 text-yellow-800`;
          case 'Utilisateur': 
            return `${baseClasses} bg-blue-100 text-blue-800`;
          default: 
            return `${baseClasses} bg-gray-100 text-gray-800`;
        }
      }
      
      if (type === 'type' || type === 'category') {
        switch (value) {
          case 'Mobile Money': 
            return `${baseClasses} bg-purple-100 text-purple-800`;
          case 'Transfert d\'argent': 
          case 'Transfert': 
            return `${baseClasses} bg-blue-100 text-blue-800`;
          case 'Transfert international': 
            return `${baseClasses} bg-green-100 text-green-800`;
          case 'Paiement': 
            return `${baseClasses} bg-indigo-100 text-indigo-800`;
          default: 
            return `${baseClasses} bg-gray-100 text-gray-800`;
        }
      }
      
      return `${baseClasses} bg-blue-100 text-blue-800`;
    }

    doAction(a: TableAction, row: any) {
      
      this.action.emit({ action: a.id, item:row });
    }
  
    getStatusColor(status: string): string {
      switch (status) {
        case 'success':
          return 'green';
        case 'warning':
          return 'orange';
        case 'error':
          return 'red';
        default:
          return 'gray';
      }
    }
    
  getEndIndex(): number {
    return Math.min(this.pagination.page * this.pagination.pageSize, this.pagination.total);
  }
}