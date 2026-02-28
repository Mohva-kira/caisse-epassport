import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { 
  heroPlus, 
  heroUser, 
  heroCog6Tooth,
  heroUserPlus,
  heroBuildingStorefront,
  heroWrenchScrewdriver
} from '@ng-icons/heroicons/outline';

@Component({
  selector: 'app-quick-actions',
  standalone: true,
  imports: [CommonModule, NgIcon, RouterLink],
  templateUrl: './quick-actions.html',
  styleUrl: './quick-actions.css',
  providers: [
    provideIcons({ 
      heroPlus, 
      heroUser, 
      heroCog6Tooth,
      heroUserPlus,
      heroBuildingStorefront,
      heroWrenchScrewdriver
    })
  ],
})
export class QuickActions {
@Input() data = [
  { id: 0, title: 'Vouchers epassport', icon: 'heroUserPlus', color: 'bg-blue-500', route: '/operations/paiement/epassport' },
    { id: 1, title: 'Gestion des reseaux', icon: 'heroBuildingStorefront', color: 'bg-green-500', route: '/admin/reseau/agences' },
    { id: 3, title: 'Gestion des services', icon: 'heroWrenchScrewdriver', color: 'bg-purple-500', route: '/admin/services/epassport' },
  
]

getIconPath(icon: string): string {
  return icon;
}

getActionColor(color: number): string {
  switch(color) {
    case 0: return 'bg-purple-500';
    case 1: return 'bg-yellow-500';
    case 2: return 'bg-green-500';
    case 3: return 'bg-green-500';
    default: return 'bg-red-300';
  }
}

getIconColor(color: number): string {
  switch(color) {
    case 0: return 'bg-purple-100 text-purple-600';
    case 1: return 'bg-yellow-100 text-yellow-600';
    case 2: return 'bg-green-100 text-green-600';
    case 3: return 'bg-green-500';
    default: return 'bg-red-100 text-red-600';
  }
}

}
