import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiurl } from '../constants/fields'; 
import { catchError, map, Observable, throwError } from 'rxjs';

import { currentUser, getHeaders } from '../constants/state';
import { isTokenExpiredPayload } from '../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class OperationServices {
  private api_url = apiurl; // Remplace par l'URL de ton API

  user = currentUser()
  header = getHeaders()


  
  constructor( private http: HttpClient ) { }

  get_account_by_alias(alias: any): Observable<any> {
    
    return this.http.get<any>(`${this.api_url}account/get-account-infos-by-alias/${alias}`, 
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
}


get_operations_by_agent(data: any): Observable<any> {
  return this.http.post<any>(`${this.api_url}operation/get-operations-by-agent`,
    data,
    { headers: this.header }
  ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

  get_account_by_number(account_number: any): Observable<any> {
    
    return this.http.get<any>(`${this.api_url}account/get-account-by-client/${account_number}`, 
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
}

get_account_infos(account: any): Observable<any> {
  
  return this.http.post<any>(`${this.api_url}account/get-account-infos}`, 
    account,
    { headers: this.header }
  ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

add_account_to_client(account: any): Observable<any> {
  
  return this.http.post<any>(`${this.api_url}account/create-account}`, 
    account,
    { headers: this.header }
  ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

create_account(operation: any): Observable<any> {
  return this.http.post<any>(`${this.api_url}account/create`, 
    operation,
    { headers: this.header }
  ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

generate_receipt(operation: any): Observable<any> {
  return this.http.get<any>(`${this.api_url}operation/download-receipt/${operation?.id}`, 
    
    { headers: this.header }
  ).pipe(
    map((response: any) => {
      return response; // return response from API
    }),
    catchError(this.handleError)
  );
}

download_receipt(filename: any): Observable<HttpResponse<Blob>> {
  return this.http.get(`${this.api_url}download/receipt/${filename}`, 
    {
      headers: this.header,
      observe: 'response',
      responseType: 'blob'
    }
  ).pipe(
    map((response: HttpResponse<Blob>) => {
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
    const errorMessage = error?.error?.message || error?.message || 'Une erreur est survenue; veuillez réessayer plus tard.';
    return throwError(() => {
      const err = new Error(errorMessage);
      // Attacher l'erreur HTTP originale pour référence
      (err as any).error = error.error;
      (err as any).status = error.status;
      return err;
    });
  }

}
