import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiurl } from '../constants/fields'; 
import { catchError, map, Observable, throwError } from 'rxjs';

import { currentUser, getHeaders } from '../constants/state';
import { isTokenExpiredPayload } from '../auth-guard'; 


@Injectable({
  providedIn: 'root'
})
export class ClientService {
  private api_url = apiurl; // Remplace par l'URL de ton API
  private headers = getHeaders();
  user = currentUser()
  header = this.headers

  constructor( private http: HttpClient ) { }

  create_client(client: any): Observable<any> {
    
    return this.http.post<any>(`${this.api_url}client/create-client`, 
      client,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
}

get_accounts_by_alias(data: any): Observable<any> {
  return this.http.get<any>(`${this.api_url}account/get-account-infos-by-alias/${data}`, 
    { headers: this.header }
  ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}


get_accounts_by_client(data: any): Observable<any> {
  return this.http.get<any>(`${this.api_url}account/get-accounts-by-client/${data}`,
    { headers: this.header }
  ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

  get_qr_token(client: any): Observable<any> {
    
    return this.http.post<any>(`${this.api_url}client/generate-qr-token`, 
      client,
      { headers: this.header }
    ).pipe(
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
      (err as any).error = error.error;
      (err as any).status = error.status;
      return err;
    });
  }

}
