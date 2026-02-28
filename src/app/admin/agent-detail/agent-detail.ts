import { CommonModule } from '@angular/common';
import { ServiceServicesList } from './../../pages/services/service-services-list';
import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgIcon, NgIconComponent, provideIcons } from '@ng-icons/core';
import { ToastService } from '../../components/toast-component/toats-service';
import { Skeleton } from '../../components/skeleton/skeleton';
import {
  heroBookmarkSquare,
  heroCheckCircle,
  heroPlus,
  heroSpeakerWave,
  heroXCircle,
  heroXMark,
} from '@ng-icons/heroicons/outline';

@Component({
  selector: 'app-agent-detail',
  imports: [CommonModule, NgIconComponent, Skeleton],
  providers: [provideIcons({ heroPlus, heroSpeakerWave, heroBookmarkSquare, heroXMark, heroCheckCircle })],
  templateUrl: './agent-detail.html',
  styleUrl: './agent-detail.css',
})
export class AgentDetail {
  agent: any = null;
  services: any = [];
  isLoading: boolean = false;
  selectedServicesIds: any[] = [];
  agentAvailableServices: any[] = [];
  isAddingService: boolean = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private cdr: ChangeDetectorRef,
    private services_service: ServiceServicesList,
    private toastService: ToastService,
    private dialogRef: MatDialogRef<AgentDetail>
  ) {
    console.log('Données injectées dans le dialogue:', data);
    this.agent = data;
    this.isLoading = true;
  }

  getAgentAvailableServices() {
    this.isLoading = true;
    this.services_service.get_services_by_agent(this.agent.id).subscribe({
      next: (response) => {
        console.log('Services disponibles:', response);
        this.agentAvailableServices = response.data;
        this.selectedServicesIds = response.data.map((service: any) => service.id);
        this.agentAvailableServices = response.data.map((service: any) => service.id);
        this.cdr.detectChanges();
        this.cdr.markForCheck();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des services disponibles:', error);
        this.isLoading = false;
        this.toastService.show(
          'Erreur lors de la récupération des services disponibles: ' + error.message,
          'error'
        );
        this.cdr.detectChanges();
        this.cdr.markForCheck();
      },
    });
    this.cdr.detectChanges();
    this.cdr.markForCheck();
  }
  ngAfterViewInit() {
    this.getAgentAvailableServices();
    this.services_service.getServices().subscribe({
      next: (response) => {
        console.log("Services de l'agent:", response);
        this.services = response.data;
        this.toastService.show("Services de l'agent récupérés avec succès", 'success');
        this.cdr.detectChanges();
        this.cdr.markForCheck();
        this.isLoading = false;
      },
      error: (error) => {
        console.error("Erreur lors de la récupération des services de l'agent:", error);
        this.isLoading = false;
        this.toastService.show(
          "Erreur lors de la récupération des services de l'agent: " + error.message,
          'error'
        );
        this.cdr.detectChanges();
        this.cdr.markForCheck();
      },
    });
    this.cdr.detectChanges();
    this.cdr.markForCheck();
  }

  closeDialog() {
    console.log('Fermer le dialogue');
    this.selectedServicesIds = [];
    this.agentAvailableServices = [];
    this.cdr.detectChanges();
    this.cdr.markForCheck();
    this.dialogRef?.close();
  }

  selectService(service: any) {
    console.log('Service sélectionné:', service);
    if (this.selectedServicesIds.includes(service.id)) {
      this.isAddingService = false;
      this.removeService(service);
    this.addService();

      return;
    }

    this.isAddingService = true;
    this.selectedServicesIds.push(service.id);
    this.agentAvailableServices = this.agentAvailableServices.filter((s) => s.id !== service.id);
    this.cdr.detectChanges();
    this.cdr.markForCheck();
    this.addService();
  }

  ngOnInit() {
    console.log("Données de l'agent:", this.agent);
  }

  removeService(service: any) {
    console.log('Service supprimé:', service);
    this.selectedServicesIds = this.selectedServicesIds.filter((id) => id !== service.id);
    this.agentAvailableServices = this.agentAvailableServices.filter((s) => s.id !== service.id);
    console.log('Services disponibles:', this.agentAvailableServices);
    console.log('Services sélectionnés:', this.selectedServicesIds);
    this.cdr.detectChanges();
    this.cdr.markForCheck();
  }

  addService() {
    console.log('Ajouter un service');
    this.isLoading = true;
    this.services_service
      .add_service_to_agent({
        agent_id: this.agent.id,
        service_ids: this.selectedServicesIds,
      })
      .subscribe({
        next: (response) => {
          console.log('Service ajouté:', response);
          this.isAddingService ? this.toastService.show('Service ajouté avec succès', 'success') : this.toastService.show('Service retiré avec succès', 'success');
          this.getAgentAvailableServices();
          
          this.isLoading = false;
          this.cdr.detectChanges();
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error("Erreur lors de l'ajout du service:", error);
          this.toastService.show("Erreur lors de l'ajout du service: " + error.message, 'error');
          this.isLoading = false;
          this.cdr.detectChanges();
          this.cdr.markForCheck();
        },
      });
  }
}
