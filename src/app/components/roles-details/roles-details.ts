import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ToastService } from '../toast-component/toats-service';
import { RolesService } from '../../admin/roles/roles-service';
import { MenusService } from '../../admin/menus/menus-service';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroPlus, heroXMark, heroCheckCircle } from '@ng-icons/heroicons/outline';

@Component({
  selector: 'app-roles-details',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIconComponent],
  providers: [
    provideIcons({
      heroPlus,
      heroXMark,
      heroCheckCircle,
    }),
  ],
  templateUrl: './roles-details.html',
  styleUrl: './roles-details.css',
})
export class RolesDetails implements OnInit {
  allMenus: any[] = [];
  grantedMenus: any[] = [];
  selectedRole: any = null;
  isLoading: boolean = false;
  isSaving: boolean = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService,
    private rolesService: RolesService,
    private menusService: MenusService,
    private dialogRef: MatDialogRef<RolesDetails>,
    private dialog: MatDialog
  ) {
    this.selectedRole = data.distributeurs || data.row || null;
    this.allMenus = data.menuList || [];
  }

  ngOnInit() {
    if (this.selectedRole && this.selectedRole.id) {
      this.getMenusByRole();
    }
  }

  grantMenu(menu: any) {
    if (!this.grantedMenus.some((m) => m.id === menu.id)) {
      this.grantedMenus.push(menu);
      this.allMenus = this.allMenus.filter((m) => m.id !== menu.id);
      this.cdr.detectChanges();
    }
  }

  revokeMenu(menu: any) {
    this.grantedMenus = this.grantedMenus.filter((m) => m.id !== menu.id);
    this.allMenus.push(menu);
    this.cdr.detectChanges();
  }

  getMenusByRole() {
    if (!this.selectedRole || !this.selectedRole.id) {
      return;
    }

    this.isLoading = true;
    this.menusService.getMenusByRole(this.selectedRole.id).subscribe({
      next: (response) => {
        this.grantedMenus = response.data || [];
        // Filtrer les menus déjà assignés de la liste des menus disponibles
        this.allMenus = this.allMenus.filter(
          (m) => !this.grantedMenus.some((gm) => gm.id === m.id)
        );
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des menus du rôle:', error);
        this.toastService.show(
          "Erreur lors de la récupération des menus du rôle",
          'error'
        );
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  addMenuToRole() {
    if (!this.selectedRole || !this.selectedRole.id) {
      this.toastService.show('Aucun rôle sélectionné', 'error');
      return;
    }

    if (this.grantedMenus.length === 0) {
      this.toastService.show('Aucun menu à ajouter', 'warning');
      return;
    }

    this.isSaving = true;
    const data = {
      role_id: this.selectedRole.id,
      menuIds: this.grantedMenus.map((m) => m.id),
    };

    this.rolesService.addMenuToRole(data).subscribe({
      next: (response) => {
        this.toastService.show('Menus assignés au rôle avec succès', 'success');
        this.isSaving = false;
        this.cdr.detectChanges();
        // Fermer le modal et retourner le résultat
        this.dialogRef.close(true);
      },
      error: (error) => {
        console.error('Erreur lors de l\'assignation des menus au rôle:', error);
        this.toastService.show(
          error.message || "Erreur lors de l'assignation des menus",
          'error'
        );
        this.isSaving = false;
        this.cdr.detectChanges();
      },
    });
  }

  onCancel() {
    if (this.data.onCancel) {
      this.data.onCancel();
    } else {
      this.dialogRef.close(false);
    }
  }

  onClose() {
    this.dialogRef.close(false);
  }
}
