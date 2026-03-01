import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser, getAuthToken, getHeaders } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard';

@Injectable({
  providedIn: 'root',
})
export class EpassportService {
  
    private api_url = apiurl; // Remplace par l'URL de ton API
    private api_url_back = api_backoffice_url 

    user = currentUser()
  
    header = getHeaders()
  
    constructor( private http: HttpClient ) { }

    buy_epassport_voucher(data: any): Observable<any> {
      return this.http.post<any>(`${this.api_url}gestion/voucher/buy`, 
        data,
        { headers: this.header }
      ).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }
    confirm_and_print_epassport_voucher(data: any): Observable<any> {

      return this.http.post<any>(`${this.api_url}gestion/voucher/confirm-and-print`,
        data,
        { headers: this.header }
      ).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }

    voucher_to_cancel(data: any): Observable<any> {
      return this.http.post<any>(`${this.api_url}gestion/voucher-to-cancel/submit-to-cancel`,
        data,
        { headers: this.header }
      ).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }

    voucher_to_cancel_confirm(data: any): Observable<any> {
      return this.http.post<any>(`${this.api_url}gestion/voucher-to-cancel/validate-cancel-submit`,
        data,
        { headers: this.header }
      ).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }

    regenerer_epassport_voucher(data: any): Observable<any> {
      return this.http.post<any>(`${this.api_url}gestion/voucher/regenerate`,
        data,
        { headers: this.header }
      ).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)

      );
    }

    get_vouchers_by_page(data: any): Observable<any> {
      return this.http.post<any>(`${this.api_url}gestion/voucher/get-by-page`,
        data,
        { headers: this.header }
      ).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }

    cancel_voucher(data: any): Observable<any> {
      return this.http.post<any>(`${this.api_url}gestion/voucher/cancel/${data.code}`,
        data,
        { headers: this.header }
      ).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }

    get_params_by_agent(agent_id: any): Observable<any> {
      return this.http.get<any>(`${this.api_url}gestion/param-agent/get-params-by-agent/${agent_id}`, { headers: this.header });
    }

    get_vouchers_to_cancel(data: { page: number; size: number; status?: string }): Observable<any> {
      return this.http.post<any>(`${this.api_url}gestion/voucher-to-cancel/get-vouchers-to-cancel`, data, { headers: this.header })
        .pipe(
          map((response: any) => response),
          catchError(this.handleError)
        );
    }


    delete_voucher(data: any): Observable<any> {
      return this.http.post<any>(`${this.api_url}gestion/voucher/delete/${data.code}`,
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
