import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard'; 

@Injectable({
  providedIn: 'root',
})
export class ClientServices {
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

  getClients(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}client/get-clients`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  createClient(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}client/create-client`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  getClientByAlias(alias: string): Observable<any> {
    return this.http.get<any>(`${this.api_url}client/get-client-by-alias/${alias}`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  updateClient(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}client/update-client`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  activate_or_disable_client(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}client/activate-or-disable`, data, { headers: this.header } ).pipe(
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
      err.name = 'HttpError';
      return err;
    });
  }
}
