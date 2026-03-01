import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { 
  heroUsers,
  heroClock,
  heroUserGroup,
  heroChatBubbleLeftRight,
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
      heroUsers,
      heroClock,
      heroUserGroup,
      heroChatBubbleLeftRight,
      heroBuildingStorefront,
      heroWrenchScrewdriver
    })
  ],
})
export class QuickActions {
  @Input() pendingCancellationCount: number = 0;

  @Input() data = [
    { 
      id: 0, 
      title: 'Gestion des agents', 
      icon: 'heroUsers', 
      color: 'indigo',
      route: '/admin/agents'
    },
    { 
      id: 1, 
      title: 'Vouchers en attente d\'annulation', 
      icon: 'heroClock', 
      color: 'amber',
      route: '/admin/paiement/epassport',
      queryParams: { status: 'WAITING' }
    },
    { 
      id: 2, 
      title: 'Gestion des utilisateurs', 
      icon: 'heroUserGroup', 
      color: 'emerald',
      route: '/admin/users'
    },
   
  ]

  getActionColor(color: string): string {
    const colorMap: { [key: string]: string } = {
      'indigo': 'bg-indigo-500 hover:bg-indigo-600',
      'amber': 'bg-amber-500 hover:bg-amber-600',
      'emerald': 'bg-emerald-500 hover:bg-emerald-600',
      'rose': 'bg-rose-500 hover:bg-rose-600'
    };
    return colorMap[color] || 'bg-gray-500 hover:bg-gray-600';
  }

  getIconColor(color: string): string {
    const colorMap: { [key: string]: string } = {
      'indigo': 'bg-indigo-100 text-indigo-600',
      'amber': 'bg-amber-100 text-amber-600',
      'emerald': 'bg-emerald-100 text-emerald-600',
      'rose': 'bg-rose-100 text-rose-600'
    };
    return colorMap[color] || 'bg-gray-100 text-gray-600';
  }

  getBadgeCount(item: any): number | null {
    if (item.id === 1 && this.pendingCancellationCount > 0) {
      return this.pendingCancellationCount;
    }
    return null;
  }
}
