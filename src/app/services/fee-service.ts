import { Injectable } from '@angular/core';
import { apiurl } from '../constants/fields';

import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';
import { currentUser } from '../constants/state';
import { isTokenExpiredPayload } from '../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class FeeService {
  private api_url = apiurl; // Remplace par l'URL de ton API

  user = currentUser()
  header = {
    'content-type': 'application/json',
    Accept: 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    Authorization: `Bearer ${this.user.token}`
  }

  constructor( private http: HttpClient ) {

   }

  /** Handle Http operation that failed */
  get_services(data: any){
    return this.http.get<any>(`${this.api_url}fee/get-services-fees/${data}`,
      { headers: this.header }
    )
  }


  get_fee_by_service(data: any){
    return this.http.post<any>(`${this.api_url}fee/get-fee-by-service-and-amount`,
      data, 
      { headers: this.header }
    )
  }
  get_fee_by_id(data: any){
    return this.http.get<any>(`${this.api_url}fee/get-fee-by-id/${data}`,
      { headers: this.header }
    )
  }


   private handleError(error: any) {
    console.error('An error occurred:', error);
    // Vérifier l'expiration du token AVANT de créer une nouvelle erreur
    isTokenExpiredPayload(error.error || error);
    
    // Préserver les informations de l'erreur HTTP dans le message
    let errorMessage = 'Une erreur est survenue; veuillez réessayer plus tard.';
    if (error?.error instanceof ErrorEvent) {
      // Erreur côté client ou problème de réseau
      errorMessage = `Erreur : ${error.error.message}`;
    } else {
      // Le backend a retourné un code d'état non réussi - utiliser le message de l'API si disponible
      errorMessage = error?.error?.message || error?.message || `Erreur Code : ${error?.status}`;
    }
    return throwError(() => {
      const err = new Error(errorMessage);
      // Attacher l'erreur HTTP originale pour référence
      (err as any).error = error.error;
      (err as any).status = error.status;
      return err;
    });
  }

}
