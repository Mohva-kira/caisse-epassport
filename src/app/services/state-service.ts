import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Service {
  service: any;
  nb_operation: number;
  total_amount: number;
  path: string;
}



@Injectable({
  providedIn: 'root'
})
export class StateService {
  private readonly defaultServices: Service[] = [
    { service: { id: '1', name: 'Service A' }, nb_operation: 10, total_amount: 1000, path: '/service-a' },
    { service: { id: '2', name: 'Service B' }, nb_operation: 5, total_amount: 500, path: '/service-b'}
  ];

  private servicesSubject = new BehaviorSubject<Service[]>(this.defaultServices);
  public services$ = this.servicesSubject.asObservable();

  constructor() {
    this.initializeFromStorage();
  }

  // Initialiser depuis le localStorage si disponible
  private initializeFromStorage() {
    try {
      const storedServices = localStorage.getItem('app_services');
      if (storedServices) {
        const services = JSON.parse(storedServices);
        this.servicesSubject.next(services);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des services depuis le storage:', error);
    }
  }

  // Obtenir les services actuels
  getServices(): Service[] {
    return this.servicesSubject.value;
  }

  // Mettre à jour les services
  setServices(services: Service[]) {
    this.servicesSubject.next(services);
    this.saveToStorage(services);
  }

  // Ajouter un service
  addService(service: Service) {
    const currentServices = this.getServices();
    const updatedServices = [...currentServices, service];
    this.setServices(updatedServices);
  }

  // Supprimer un service
  removeService(serviceId: string) {
    const currentServices = this.getServices();
    const updatedServices = currentServices.filter(s => s.service.id !== serviceId);
    this.setServices(updatedServices);
  }

  // Rafraîchir les services (recharger depuis une API ou réinitialiser)
  refreshServices() {
    // Option 1: Recharger depuis une API
    // this.apiService.getServices().subscribe(services => {
    //   this.setServices(services);
    // });

    // Option 2: Réinitialiser aux valeurs par défaut
    this.setServices([...this.defaultServices]);
  }

  // Vider l'état (lors de la déconnexion)
  clearState() {
    this.servicesSubject.next([]);
    this.clearStorage();
  }

  // Réinitialiser aux valeurs par défaut
  resetToDefault() {
    this.setServices([...this.defaultServices]);
  }

  // Sauvegarder dans le localStorage
  private saveToStorage(services: Service[]) {
    try {
      localStorage.setItem('app_services', JSON.stringify(services));
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des services:', error);
    }
  }

  // Supprimer du localStorage
  private clearStorage() {
    localStorage.removeItem('app_services');
  }
}