import { Component, Input, ChangeDetectorRef, HostListener } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { NgIf } from '@angular/common';
import { heroBars3CenterLeft, heroUser, heroUserCircle, heroArrowRightOnRectangle } from '@ng-icons/heroicons/outline';
import { currentUser, clearUserCache } from '../../constants/state';
import { Router, RouterLink } from '@angular/router';
import { StateService } from '../../services/state-service';

@Component({
  selector: 'app-navbar',
  imports: [
    NgIconComponent, 
    RouterLink,
    NgIf
  ],
  providers: [
    provideIcons({ heroUser, heroUserCircle, heroArrowRightOnRectangle })
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class Navbar {
  @Input() title = '';
  
  user = currentUser();
  isDropdownOpen: boolean = false;

  constructor(
    private router: Router,
    private stateService: StateService,
    private cdr: ChangeDetectorRef
  ) {
    console.log('Navbar component initialized with title:', this.title);
    console.log('Current user:', this.user);
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  closeDropdown() {
    this.isDropdownOpen = false;
  }

  getUserDisplayName(): string {
    if (this.user?.agent?.firstname && this.user?.agent?.lastname) {
      return `${this.user.agent.firstname} ${this.user.agent.lastname}`;
    }
    return this.user?.username || 'Utilisateur';
  }

  getUserRoleDisplay(): string {
    if (this.user?.role?.name) {
      return this.user.role.name.toUpperCase();
    }
    return '';
  }

  getUserInitials(): string {
    const name = this.getUserDisplayName();
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  logOut() {
    // Vider l'état lors de la déconnexion
    this.stateService.clearState();
    localStorage.clear();
    clearUserCache();

    // Rediriger vers la page de connexion
    this.router.navigate(['/']);
    this.cdr.detectChanges();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-dropdown-container')) {
      this.closeDropdown();
    }
  }
}
