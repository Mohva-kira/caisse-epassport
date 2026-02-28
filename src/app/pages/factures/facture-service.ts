import { Injectable } from '@angular/core';
import { currentUser, getHeaders } from '../../constants/state';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { LoginService } from './../../components/login/login-service';
import { catchError, map, throwError } from 'rxjs';
import { isTokenExpiredPayload } from '../../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class FactureService {
   private api_url = apiurl; // Remplace par l'URL de ton API
   private api_backoffice_url = api_backoffice_url;
  
    user = currentUser()
    
    header = getHeaders()
    constructor( private http: HttpClient ) { }

    getFacturiers() {
      return this.http.get(`${ this.user.role.name === 'ADMIN' ? this.api_backoffice_url : this.api_url}facturier/get-all`, { headers: this.header }).pipe(
            map((response: any) => {
              return response; // return response from API
            }),
            catchError(this.handleError)
          );
    }

    
    get_facturier_services(facturierId: number) {
      return this.http.get(`${ this.user.role.name === 'ADMIN' ? this.api_backoffice_url : this.api_url}facturier/get-facturier-services`, { headers: this.header }).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }


    pay_invoice(data: any) {
      return this.http.post(`${ this.user.role.name === 'ADMIN' ? this.api_backoffice_url : this.api_url}operation/pay-invoice`, data, { headers: this.header }).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }

    create_facturier(data: any) {
      return this.http.post(`${ this.user.role.name === 'ADMIN' ? this.api_backoffice_url :   this.api_url}facturier/create`, data, { headers: this.header }).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }
   

    /** Handle Http operation that failed */

  private handleError(error: any) {
    console.error('Une erreur est survenue :', error?.error?.message || error?.message);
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
