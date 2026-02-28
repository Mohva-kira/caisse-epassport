import { isAdmin } from './../../constants/fields';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser, getAuthToken, getHeaders } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class CompteService {
  
  private api_url = apiurl; // Remplace par l'URL de ton API
  private api_url_back = api_backoffice_url 

  user = currentUser()
  
  header = getHeaders()

  constructor( private http: HttpClient ) { }

  get_types_pieces(): Observable<any> {
    return this.http.get<any>(`${isAdmin ? this.api_url_back : this.api_url}opening-account/types-pieces`,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_account_types(): Observable<any> {
    return this.http.get<any>(`${isAdmin ? this.api_url_back : this.api_url}opening-account/get-account-types`,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_account_sends(data: any): Observable<any> {
    return this.http.get<any>(`${isAdmin ? this.api_url_back : this.api_url}opening-account/get-opening-requests/${data}`,
         { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  send_opening_account_request(data: any): Observable<any> {
    return this.http.post<any>(`${isAdmin ? this.api_url_back : this.api_url}opening-account/send-opening-account-request`,
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_countries(): Observable<any> {  
    return this.http.get<any>(`${isAdmin ? this.api_url_back : this.api_url}opening-account/get-countries`,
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
    // Gérer l'erreur ici (par exemple, journaliser, afficher un message, etc.)
    isTokenExpiredPayload(error.error || error);  
    console.error('Une erreur est survenue :', error.error.message || error.message);
    return throwError(() => {
      const err = new Error('Une erreur est survenue; veuillez réessayer plus tard.');
      (err as any).error = error.error;
      (err as any).status = error.status;
      return err;
    });
  }
}
