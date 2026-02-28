import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard'; 


@Injectable({
  providedIn: 'root',
})
export class FeesServices {
  private api_url = api_backoffice_url; // Remplace par l'URL de ton API
  
  user = currentUser()
  header = {
    'content-type': 'application/json',
    Accept: 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    Authorization: `Bearer ${this.user.token}`
  }

  constructor( private http: HttpClient ) { }


getFees(): Observable<any> {
  return this.http.get<any>(`${this.api_url}fee/get-all`, { headers: this.header } ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

createFee(data: any): Observable<any> {
  return this.http.post<any>(`${this.api_url}fee/configure-fee-for-service`, data, { headers: this.header } ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

updateFee(data: any): Observable<any> {
  return this.http.post<any>(`${this.api_url}fee/update`, data, { headers: this.header } ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

activate_or_disable_fee(data: any): Observable<any> {
  return this.http.post<any>(`${this.api_url}fee/activate-or-disable`, data, { headers: this.header } ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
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
    err.name = error?.name || 'error';
    err.message = errorMessage;
    return err;
  });
}
}
