import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser, getAuthToken, getHeaders } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class DepotServices {

  private api_url = apiurl; // Remplace par l'URL de ton API
  private api_url_back = api_backoffice_url 

  user = currentUser()
  
  header = getHeaders()

  constructor( private http: HttpClient ) { }

  make_depot(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}operation/make-deposit`, 
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }




  get_operations_by_agent(data: any): Observable<any> {
    return this.http.post<any>(`${ this.user?.role?.name === 'ADMIN' ? this.api_url_back : this.api_url}operation/get-operations-by-agent`,
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_dayly_statistics(data: any): Observable<any> {
    return this.http.post<any>(`${ this.user?.role?.name === 'ADMIN' ? this.api_url_back : this.api_url}operation/get-dayly-statistics`,
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_total_amount_by_zone(): Observable<any> {
    return this.http.get<any>(`${this.api_url_back}operation/get-total-amount-by-zone`, { headers: this.header } ).pipe(
        map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_operation_total_amount(data: any): Observable<any> {
    return this.http.get<any>(`${this.api_url_back}operation/get-operation-total-amount`,
      
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_operations_all(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url_back}operation/get-operations`,
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_operations_by_client(data: any): Observable<any> {
    return this.http.post<any>(`${this.user?.role?.name === 'ADMIN' ? this.api_url_back : this.api_url}operation/get-operations-by-client`,
      data,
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
