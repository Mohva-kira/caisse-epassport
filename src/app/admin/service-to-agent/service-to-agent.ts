import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServicesService } from '../../services/services-service';
import { ToastService } from '../../components/toast-component/toats-service';
import { AgentsService } from '../../pages/agents/agents-service';
import { ModalSkeleton } from '../../components/modal-skeleton/modal-skeleton';
import { Error } from '../../components/error/error';

@Component({
  selector: 'app-service-to-agent',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalSkeleton, Error],
  templateUrl: './service-to-agent.html',
  styleUrl: './service-to-agent.css',
})
export class ServiceToAgent implements OnInit {

  constructor(
    private serviceService: ServicesService,
    private agentService: AgentsService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
  ) {}

  isLoading: boolean = false;
  isError: boolean = false;
  isModalLoading: boolean = false;
  isModalError: boolean = false;
  errorMessage: string = '';
  
  // Données
  services: any[] = [];
  agents: any[] = [];
  selectedAgent: any = null;
  assignedServices: Set<number> = new Set(); // Services déjà assignés à l'agent
  affectedServices: Set<number> = new Set(); // Services qu'on vient d'ajouter/retirer

  ngOnInit() {
    this.loadAgents();
    this.loadServices();
  }

  loadAgents() {
    this.agentService.get_agent_by_type({ type: 'AGENT' }).subscribe({
      next: (response) => {
        console.log('Agents récupérés:', response);
        this.agents = response.data?.items || [];
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error fetching agents:', error);
        this.isError = true;
        this.errorMessage = error.message;
      },
    });
  }

  loadServices() {
    this.isLoading = true;
    this.serviceService.get_services_all().subscribe({
      next: (response) => {
        console.log('Services', response);
        this.services = response.data || [];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error fetching services:', error);
        this.isError = true;
        this.errorMessage = error.message;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onAgentChange() {
    if (this.selectedAgent) {
      // Charger les services assignés à cet agent
      this.loadAssignedServices();
    } else {
      this.assignedServices.clear();
      this.affectedServices.clear();
    }
    this.cdr.detectChanges();
  }

  loadAssignedServices() {
    // TODO: Implémenter l'API pour récupérer les services assignés à un agent
    // Pour l'instant, on initialise avec un Set vide
    this.assignedServices = new Set();
    this.affectedServices.clear();
    this.cdr.detectChanges();
  }

  toggleService(serviceId: number) {
    if (!this.selectedAgent) {
      this.toastService.show('Veuillez sélectionner un agent', 'error');
      return;
    }

    // Si le service est déjà assigné, on le retire
    if (this.assignedServices.has(serviceId)) {
      this.assignedServices.delete(serviceId);
      this.affectedServices.delete(serviceId);
    } else {
      // Sinon, on l'ajoute
      this.assignedServices.add(serviceId);
      this.affectedServices.add(serviceId);
    }
    this.cdr.detectChanges();
  }

  isServiceAssigned(serviceId: number): boolean {
    return this.assignedServices.has(serviceId);
  }

  isServiceAffected(serviceId: number): boolean {
    return this.affectedServices.has(serviceId);
  }

  saveAssignments() {
    if (!this.selectedAgent) {
      this.toastService.show('Veuillez sélectionner un agent', 'error');
      return;
    }

    if (this.affectedServices.size === 0) {
      this.toastService.show('Aucune modification à enregistrer', 'error');
      return;
    }

    this.isModalLoading = true;
    this.isModalError = false;

    // TODO: Implémenter l'API pour sauvegarder les assignations
    // Exemple de structure de données à envoyer:
    const data = {
      agentId: this.selectedAgent.id,
      serviceIds: Array.from(this.assignedServices)
    };

    // Simulation d'un appel API
    setTimeout(() => {
      console.log('Sauvegarde des assignations:', data);
      this.toastService.show('Assignations enregistrées avec succès', 'success');
      this.isModalLoading = false;
      this.affectedServices.clear();
      this.cdr.detectChanges();
    }, 1000);

    // Décommenter quand l'API sera disponible:
    /*
    this.serviceService.assignServicesToAgent(data).subscribe({
      next: (response) => {
        console.log('Assignations enregistrées:', response);
        this.toastService.show('Assignations enregistrées avec succès', 'success');
        this.isModalLoading = false;
        this.affectedServices.clear();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error saving assignments:', error);
        this.isModalError = true;
        this.errorMessage = error.message;
        this.isModalLoading = false;
        this.cdr.detectChanges();
      },
    });
    */
  }

  getAffectedServicesCount(): number {
    return this.affectedServices.size;
  }
}
