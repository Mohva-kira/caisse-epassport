import { Injectable } from '@angular/core';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { currentUser } from '../../constants/state';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';
import { isTokenExpiredPayload } from '../../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class ServiceServicesList {
  
    user = currentUser()
  private api_url = apiurl; // Remplace par l'URL de ton API
  private api_backoffice = api_backoffice_url;
    header = {
      'content-type': 'application/json',
      Accept: 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      Authorization: `Bearer ${this.user.token}`
    }
  
    constructor( private http: HttpClient ) { }

    createService(data: any) {
      // Si data est un FormData, ne pas définir le content-type (laisser Angular le gérer)
      const headers: any = {};
      
      // Copier les headers sauf content-type si c'est un FormData
      if (data instanceof FormData) {
        // Pour FormData, Angular définira automatiquement le bon content-type avec boundary
        headers['Authorization'] = `Bearer ${this.user.token}`;
        headers['Accept'] = 'application/json';
      } else {
        // Pour JSON, utiliser tous les headers
        Object.assign(headers, this.header);
      }
      
      return this.http.post<any>(`${ this.user?.role?.name === 'ADMIN' ? this.api_backoffice : this.api_url}agency-service/create`, 
        data,
        { headers: headers }
      ).pipe(
          map((response: any) => {
            return response; // return response from API
          }),
          catchError(this.handleError)
      );
    }

    activate_or_disable_service(data: any) {
      return this.http.post<any>(`${ this.user?.role?.name === 'ADMIN' ? this.api_backoffice : this.api_url}agency-service/activate-or-disable`, 
        data,
        { headers: this.header }
      ).pipe(
          map((response: any) => {
            return response; // return response from API
          }),
          catchError(this.handleError)
      );
    }

    update_service(data: any) {
      return this.http.put<any>(`${ this.user?.role?.name === 'ADMIN' ? this.api_backoffice : this.api_url}agency-service/update`, 
        data,
        { headers: this.header }
      ).pipe(
          map((response: any) => {
            return response; // return response from API
          }),
          catchError(this.handleError)
      );
    }

    add_service_to_agent(data: any) {
      return this.http.post<any>(`${ this.user?.role?.name === 'ADMIN' ? this.api_backoffice : this.api_url}agency-service/add-services-to-agent`, 
        data,
        { headers: this.header }
      ).pipe(
          map((response: any) => {
            return response; // return response from API
          }),
          catchError(this.handleError)
      );
    }

    get_services_by_agent(id: any) {
      return this.http.get<any>(`${ this.user?.role?.name === 'ADMIN' ? this.api_backoffice : this.api_url}agency-service/get-services-by-agent/${id}`, 
  
        { headers: this.header }
      ).pipe(
          map((response: any) => {
            return response; // return response from API
          }),
          catchError(this.handleError)
      );
    }

  

  
     
    getServices() {
      return this.http.get<any>(`${ this.user?.role?.name === 'ADMIN' ? this.api_backoffice : this.api_url}agency-service/get-all`, 
        { headers: this.header }
      ).pipe(
          map((response: any) => {
            return response; // return response from API
          }),
          catchError(this.handleError)
      );
    }

    /** Handle Http operation that failed */
  private handleError(error: any) {
    console.error('An error occurred:', error);
    // Vérifier l'expiration du token AVANT de créer une nouvelle erreur
    isTokenExpiredPayload(error.error || error);
    
    // Préserver les informations de l'erreur HTTP dans le message
    const errorMessage = error?.error?.message || error?.message || "Une erreur c'est produite, veuillez réessayer plus tard.";
    return throwError(() => {
      const err = new Error(errorMessage);
      // Attacher l'erreur HTTP originale pour référence
      (err as any).error = error.error;
      (err as any).status = error.status;
      return err;
    });
  }
}
