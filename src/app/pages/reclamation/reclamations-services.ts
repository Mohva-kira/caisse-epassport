import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api_backoffice_url } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard'; 


@Injectable({
  providedIn: 'root',
})
export class ReclamationsServices {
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


getReclamations(data: any): Observable<any> {
  return this.http.post<any>(`${this.api_url}reclamation/get-reclamations`, data, { headers: this.header } ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

createReclamation(data: any): Observable<any> {
  return this.http.post<any>(`${this.api_url}reclamation/create`, data, { headers: this.header } ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

updateReclamation(data: any): Observable<any> {
  return this.http.put<any>(`${this.api_url}reclamation/update`, data, { headers: this.header } ).pipe(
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

