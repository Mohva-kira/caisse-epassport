import { CommonModule } from '@angular/common';
import { Component, Input, ChangeDetectionStrategy, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { Service } from '../../services/state-service';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { ionArrowDown, ionArrowUp, ionCard, ionCardOutline, ionDocumentText, ionFolderOpen, ionFolderOpenOutline, ionPhonePortrait, ionTicket, ionVolumeMediumOutline } from '@ng-icons/ionicons';
import { RouterLink } from '@angular/router';


export interface CardServiceData {
  title: string;
  description?: string;
  icon?: string;          // HTML string (SVG)
  amount?: number;
  count?: number;
  path?: string;
  query?: any;

}
@Component({
  selector: 'app-card-service',
  standalone: true,
  imports: [
    CommonModule,
    NgIconComponent,
    RouterLink,

  ],
  providers: [
    provideIcons({ ionCard , ionFolderOpenOutline, ionVolumeMediumOutline, ionArrowUp, ionArrowDown, ionDocumentText, ionPhonePortrait, ionFolderOpen, ionTicket  })
  ],
  templateUrl: './card-service.html',
  styleUrl: './card-service.css'
})
export class CardService {

  safeIcon: SafeHtml | null = null;

  @Input() data!: Service;


  constructor(private sanitizer: DomSanitizer, private cd: ChangeDetectorRef) {
  }

  ngOnInit(): void {
   this.cd.detectChanges();
   console.log('CardService initialized with data:', this.data);

  }


  ngOnChanges(): void {
    this.safeIcon = this.data?.service.icon
      ? this.sanitizer.bypassSecurityTrustHtml(this.data.service.icon)
      : null;
  }
  

  
  getMenusIcons(iconName: string) {
    console.log('Getting icon for:', iconName);
    switch (iconName?.toLowerCase()) {
      case 'arrow-up':	
        return 'ionArrowUp';
     
      case 'volume-medium-outline':
        return 'ionVolumeMediumOutline';
      case 'arrow-down':
        return 'ionArrowDown';
      case 'document-text':
      case 'settings':
        return 'ionDocumentText';
      case 'personnalisateurs & centres':
      case 'card-outline':
        return 'ionCard';
      case 'passport':
        return 'ionTicket';
      case 'vouchers':
        return 'ionTicket';
      case 'folder-outline':
        return 'ionFolderOpen';

        case '':
          return 'ionPhonePortrait';
      default:
        return 'heroHome'; // Icône par défaut au lieu de chaîne vide
    }
  }


  getBgColor(service: string): string {
    switch (service) {
      case 'DEP':
        return ' bg-slate-300/30 border-b-2 border-b-green-500/70';
      case 'OUVERTURE_COMPTE':
        return ' bg-slate-300/30 border-b-2 border-b-blue-500/70';
      case 'PAIMENT':
        return ' bg-slate-300/30 border-b-2 border-b-yellow-500/70';
      case 'ACHAT_CREDIT':
        return ' bg-slate-300/30 border-b-2 border-b-purple-500/70';
      case 'RET':
        return ' bg-slate-300/30 border-b-2 border-b-red-500/70';
      case 'RECHARGE_CARTE':
        return ' bg-slate-300/30 border-b-2 border-b-orange-500/70';
      case 'RECLAMATION':
        return ' bg-slate-300/30 border-b-2 border-b-pink-500/70';
      case 'TRANSFERT':
        return ' bg-slate-300/30 border-b-2 border-b-gray-500/70';
      case 'RECHARGEMENT_CARTE':
        return ' bg-slate-300/30 border-b-2 border-b-orange-500/70';
      case 'EPASS':
        return ' bg-slate-300/30 border-b-2 border-b-blue-500/70';
      case 'APPROV':
        return ' bg-slate-300/30 border-b-2 border-b-green-800/70';
      
      default:
        return ' bg-slate-300/30 border-b-2 border-b-gray-500/70';
    }
  } 

  

}
