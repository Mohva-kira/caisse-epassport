import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiurl } from '../constants/fields'; 
import { catchError, map, Observable, throwError } from 'rxjs';

import { currentUser, getHeaders } from '../constants/state';
import { isTokenExpiredPayload } from '../auth-guard'; 

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  private api_url = apiurl; // Remplace par l'URL de ton API
  private headers = getHeaders();
  user = currentUser()
  header = this.headers

  constructor( private http: HttpClient ) { }

  get_agent_account_infos(data: any): Observable<any> {
    return this.http.get<any>(`${this.api_url}account/get-agent-account-infos/${data}`, 
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }


  create_type_account(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}account/create-type-account`, data, 
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  create_type_piece(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}account/create-type-piece`, data, 
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }


  config_type_piece_for_account(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}account/config-type-piece-for-type-account`, data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  send_open_account_request(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}account/send-opening-account-request`, data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_accounts_type(data: any): Observable<any> {
    return this.http.get<any>(`${this.api_url}account/get-accounts-type/${data}`, 
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }
  

  generate_alias_for_client_account(data: any): Observable<any> {
    return this.http.get<any>(`${this.api_url}account/generate-alias-for-client-account/${data}`, 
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
    let errorMessage = 'Une erreur inconnue est survenue !';
    if (error?.error instanceof ErrorEvent) {
      // Erreur côté client
      errorMessage = `Erreur : ${error.error.message}`;
    } else {
      // Erreur côté serveur - utiliser le message de l'API si disponible
      errorMessage = error?.error?.message || error?.message || `Erreur Code : ${error?.status}\nMessage: ${error?.message || 'Erreur inconnue'}`;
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
