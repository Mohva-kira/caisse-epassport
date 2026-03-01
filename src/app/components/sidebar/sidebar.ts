import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { NgClass, NgIf, NgFor, CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import menusData from '../../constants/menus.json';
import adminMenu from '../../constants/menus_admin.json';
import { currentUser } from '../../constants/state';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import {
  heroArrowDownOnSquare,
  heroArrowsRightLeft,
  heroArrowUpOnSquare,
  heroBanknotes,
  heroChartBarSquare,
  heroChevronDown,
  heroChevronRight,
  heroCog6Tooth,
  heroCog8Tooth,
  heroCreditCard,
  heroDevicePhoneMobile,
  heroDocumentCurrencyEuro,
  heroDocumentText,
  heroFolder,
  heroFolderOpen,
  heroHome,
  heroIdentification,
  heroMapPin,
  heroPencil,
  heroSquares2x2,
  heroTicket,
  heroUserGroup,
  
  
} from '@ng-icons/heroicons/outline';
import { ServicesService } from '../../services/services-service';
import { MenusService } from '../../admin/menus/menus-service';

interface MenuItem {
  id: string | number;
  label: string;
  route?: string;
  icon?: string;
  children?: MenuItem[];
  activate?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [NgClass, NgIf, NgFor, RouterModule, NgIconComponent],
  providers: [
    provideIcons({
      heroHome,
      heroUserGroup,
      heroPencil,
      heroCog6Tooth,
      heroTicket,
      heroSquares2x2,
      heroArrowsRightLeft,
      heroChartBarSquare,
      heroCog8Tooth,
      heroArrowDownOnSquare,
      heroArrowUpOnSquare,
      heroFolderOpen,
      heroBanknotes,
      heroCreditCard,
      heroDevicePhoneMobile,
      heroDocumentCurrencyEuro,
      heroMapPin,
      heroDocumentText,
      heroIdentification,
      heroChevronDown,
      heroChevronRight,
    }),
  ],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar implements OnInit {
  currentRoute: string = '';
  myServices: any[] = [];
  currentYear: number = new Date().getFullYear();
  
  constructor(
    private sanitizer: DomSanitizer,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private servicesService: ServicesService,
    private menusService: MenusService
  ) {
    // Écouter les changements de route
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.url;
        // Ouvrir automatiquement les éléments parents qui ont un enfant actif
        this.openActiveParents();
        this.cdr.detectChanges();
      });
  }

  svg(raw: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(raw.trim());
  }
  openItems: Set<string | number> = new Set();

  menu: MenuItem[] = []; // rempli dans ngOnInit

  user: any = currentUser();
  private openIds = new Set<string | number>(['operations']);

  ngOnInit(): void {
    // this.menu = this.user?.role.name === 'ADMIN' ? adminMenu : menusData;
    this.currentRoute = this.router.url;

    this.getMenus();
    // Ouvrir automatiquement les éléments parents qui ont un enfant actif
    this.openActiveParents();
    
    console.log('menu', this.menu);
  }

  getMenus() {
    this.menusService.getMenusByRole(this.user?.role?.id).subscribe({
      next: (response) => {
        console.log('menus', response);
        // Filtrer les éléments activés et leurs enfants
        const filteredData = this.filterActivatedMenus(response.data);
        this.menu = this.reorderMenu(filteredData);
        console.log('menu', this.menu);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des menus:', error);
        this.cdr.detectChanges();
      },
    });
  }

  // Filtre les menus activés et leurs enfants activés
  filterActivatedMenus(menus: MenuItem[]): MenuItem[] {
    return menus
      .filter(menu => menu.activate !== false)
      .map(menu => {
        // Si le menu a des enfants, filtrer récursivement les enfants activés
        const filteredChildren = menu.children ? this.filterActivatedMenus(menu.children) : undefined;
        return {
          ...menu,
          // Préserver la propriété children : tableau vide si tous les enfants sont filtrés, undefined si pas d'enfants à l'origine
          children: menu.children ? filteredChildren : undefined
        };
      });
  }

  // Ouvre automatiquement les éléments parents qui ont un enfant actif
  openActiveParents(): void {
    const checkAndOpen = (items: MenuItem[]): void => {
      items.forEach(item => {
        if (this.hasActiveChild(item)) {
          this.openItems.add(item.id);
          if (item.children) {
            checkAndOpen(item.children);
          }
        }
      });
    };
    checkAndOpen(this.menu);
  }

  // Vérifie si un élément de menu est actif (y compris ses enfants)
  isActive(route: string | undefined): boolean {
    if (!route || route === '#') return false;
    return this.currentRoute === route || this.currentRoute.startsWith(route + '/');
  }

  // Vérifie si un élément parent a un enfant actif
  hasActiveChild(item: MenuItem): boolean {
    if (!item.children) return false;
    return item.children.some(child => {
      if (this.isActive(child.route)) return true;
      return this.hasActiveChild(child);
    });
  }

  getMenusIcons(iconName: string) {
    switch (iconName.toLowerCase()) {
      case 'dashboard':
      case 'tableau de bord':
        return 'heroHome';
      case 'gestion-reseaux':
        return 'heroMapPin';
      case 'users':
      case 'utilisateurs':
      case 'partenaire':
        return 'heroUserGroup';
      case 'menus':
        return 'heroSquares2x2';
      case 'paramètres':
      case 'settings':
        return 'heroCog6Tooth';
      case 'personnalisateurs & centres':
      case 'centres':
        return 'heroPencil';
      case 'vouchers':
      case 'bons':
        return 'heroTicket';
      case 'reseau':
        return 'heroMapPin';
      default:
        return 'heroHome'; // Icône par défaut au lieu de chaîne vide
    }
  } 

  getMenuIcons(icon: string): string {
    console.log('icon', icon);
    
    // Recherche récursive dans le menu pour trouver l'élément correspondant à l'ID
    switch (icon.toLowerCase()) {
      case 'dashboard':
      case 'tableau de bord':
        return 'heroHome';
      case 'operations':
        return 'heroArrowsRightLeft';
      case 'users':
      case 'utilisateurs':
      case 'partenaire':
        return 'heroUserGroup';
      case 'dep':
        return 'heroArrowDownOnSquare';
      case 'ret':
        return 'heroArrowUpOnSquare';
      case 'pay':
        return 'heroBanknotes';
      case 'client':
        return 'heroUserGroup';
      case 'gestion-services':
        return 'heroSquares2x2';
      case 'gestion-frais':
        return 'heroBanknotes';
      case 'gestion-reseaux':
        return 'heroMapPin';
      case 'recharge_carte':
        return 'heroCreditCard';
      case '/paiement':
        return 'heroBanknotes';
      case 'transactions':
        return 'heroArrowsRightLeft';
      case 'reclamations':
        return 'heroDocumentText';
      case 'facture/electricite':
        return 'heroDocumentCurrencyEuro';
      case 'facture/epassport':
        return 'heroTicket';
      case 'epassport':
        return 'heroTicket';
      case 'operations/achat-credit':
        return 'heroDevicePhoneMobile';
      case 'operations/paiement/epassport':
        return 'heroTicket';
      case 'operations/paiement/factures':
        return 'heroDocumentText';
      case 'operations/rechargement-cartes':
        return 'heroCreditCard';
      case 'operations/depot':
        return 'heroArrowDownOnSquare';
      case 'operations/retrait':
        return 'heroArrowUpOnSquare';
      case 'rechargement-cartes':
        return 'heroCreditCard';
      case 'ouverture-compte':
        return 'heroFolderOpen';
      case 'parametres':
        return 'heroCog8Tooth';
      case 'vouchers':
      case 'activities':
        return 'heroChartBarSquare';
      case 'roles':
        return 'heroUserGroup';
      case 'type-accounts':
        return 'heroBanknotes';
      case 'type-pieces':
        return 'heroIdentification';
      case 'type-documents':
        return 'heroDocumentText';
      case 'reseau':
        return 'heroMapPin';
      case 'pays':
        return 'heroMapPin';
      case 'currency':
        return 'heroDocumentCurrencyEuro';
      case 'agences':
        return 'heroMapPin';
      case 'agents':
        return 'heroUserGroup';
      case 'type-passport':
        return 'heroIdentification';
      case 'type-voucher':
        return 'heroTicket';
      case 'param-agent-service':
        return 'heroCog6Tooth';
      case 'menus':
        return 'heroSquares2x2';
      default:
        return 'heroHome'; // Icône par défaut au lieu de chaîne vide
    }
  }

  isOpen(id: string | number): boolean {
    return this.openItems.has(id);
  }

  // Trouve un élément de menu par son ID
  findMenuItemById(id: string | number, items: MenuItem[]): MenuItem | null {
    for (const item of items) {
      if (item.id === id) return item;
      if (item.children) {
        const found = this.findMenuItemById(id, item.children);
        if (found) return found;
      }
    }
    return null;
  }

  // Vérifie si un élément a des enfants
  hasChildren(id: string | number): boolean {
    const item = this.findMenuItemById(id, this.menu);
    if (!item) return false;
    return item.children ? item.children.length > 0 : false;
  }

  // Ouvre ou ferme un élément
  toggleItem(id: string | number, event?: Event): void {
    const item = this.findMenuItemById(id, this.menu);
    
    if (!item) return;
    
    // Si l'élément a des enfants, ouvrir/fermer le menu sans naviguer
    if (item.children && item.children.length > 0) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      if (this.openItems.has(id)) {
        this.openItems.delete(id);
      } else {
        this.openItems.add(id);
      }
    } else {
      // Si l'élément n'a pas d'enfants, naviguer vers la route
      if (item.route && item.route !== '#') {
        this.router.navigate([item.route]);
      }
    }
  }

  reorderMenu(menu: MenuItem[]): MenuItem[] {
    const desiredOrder = [
      'Tableau de bord',
      'dashboard',
      'Dashboard',
      'Epassport_agent',
      'Gestion des réseaux',
      'Transactions',
      'Utilisateurs',
      'users',
      'utilisateurs',
      'Paramètres',
      'paramètres',
      'settings',
      'vouchers',
      'partenaire',
      'partenaires',
      'personnalisateurs',
      'personnalisateurs & centres',
      'gestion-services',
    ];
    // Créer une copie du tableau pour éviter de modifier l'original
    // et préserver la structure complète des enfants
    return [...menu].sort((a, b) => {
      const indexA = desiredOrder.indexOf(a.label);
      const indexB = desiredOrder.indexOf(b.label);
      // Si les deux sont dans l'ordre désiré, trier selon l'ordre
      if (indexA !== -1 && indexB !== -1) {
        return indexA - indexB;
      }
      // Si seulement A est dans l'ordre, A vient en premier
      if (indexA !== -1) return -1;
      // Si seulement B est dans l'ordre, B vient en premier
      if (indexB !== -1) return 1;
      // Sinon, conserver l'ordre original
      return 0;
    });
  }

  // Retourne l'icône du menu en fonction de son état (ouvert/fermé)
  getMenuToggleIcon(id: string | number): string {
    return this.isOpen(id) ? 'heroChevronDown' : 'heroChevronRight';
  }

  toggle(item: MenuItem) {
    if (!item.children) return;
    if (this.openIds.has(item.id)) {
      this.openIds.delete(item.id);
    } else {
      this.openIds.add(item.id);
    }
  }

  // isOpen(id: string): boolean {
  //   console.log('openIds', this.openIds)
  //   return this.openIds.has(id);
  // }

  navigate(route: string) {
    this.router.navigate([route]);
  }

  trackById = (_: number, m: MenuItem) => m.id;
}
