import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { NgIconComponent } from '@ng-icons/core';

@Component({
  selector: 'app-admin-card',
  standalone: true,
  imports: [CommonModule, NgIconComponent],
  templateUrl: './admin-card.html',
  styleUrl: './admin-card.css'
})
export class AdminCard {
  @Input() icon = 'heroicons-outline:user-group';
  @Input() title = 'Marchands actifs';
  @Input() value = 3247;
  @Input() variation = '+5% hier';
  @Input() bgColor = 'bg-orange-100';
  @Input() iconBg = 'bg-orange-400';

}
