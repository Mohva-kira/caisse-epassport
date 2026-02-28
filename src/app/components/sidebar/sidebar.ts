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

interface MenuItem {
  id: string;
  label: string;
  route?: string;
  icon?: string;
  children?: MenuItem[];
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
    private servicesService: ServicesService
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
  openItems: Set<number> = new Set();

  menu: MenuItem[] = []; // rempli dans ngOnInit

  user: any = currentUser();
  private openIds = new Set<string>(['operations']);

  ngOnInit(): void {
    this.menu = this.user?.role.name === 'ADMIN' ? adminMenu : menusData;
    this.currentRoute = this.router.url;


    // Ouvrir automatiquement les éléments parents qui ont un enfant actif
    this.openActiveParents();
    
    console.log('menu', this.menu);
  }

  // Ouvre automatiquement les éléments parents qui ont un enfant actif
  openActiveParents(): void {
    const checkAndOpen = (items: MenuItem[]): void => {
      items.forEach(item => {
        if (this.hasActiveChild(item)) {
          this.openItems.add(Number(item.id));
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
  getMenuIcons(id: string): string {
    console.log('id', id);
    
    // Recherche récursive dans le menu pour trouver l'élément correspondant à l'ID
    switch (id.toLowerCase()) {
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
      case 'operations/achat-credit':
        return 'heroDevicePhoneMobile';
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
      default:
        return 'heroHome'; // Icône par défaut au lieu de chaîne vide
    }

    // Appel de la fonction de recherche avec le menu principal
  }

  isOpen(id: any): boolean {
    return this.openItems.has(id);
  }

  // Ouvre ou ferme un élément
  toggleItem(id: any): void {
    if (this.openItems.has(id)) {
      this.openItems.delete(id);
    } else {
      this.openItems.add(id);
    }
  }

  // Retourne l'icône du menu en fonction de son état (ouvert/fermé)
  getMenuToggleIcon(id: any): string {
    return this.isOpen(id) ? 'chevron-down' : 'chevron-right';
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
