import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { isTokenExpiredPayload } from '../../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  

  private api_url = apiurl; // Remplace par l'URL de ton API
  private backoffice_url = api_backoffice_url
  constructor( private http: HttpClient ) { }

  /** POST: Add a new doctor */
  login(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}auth/login`, data).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  login_backoffice(data: any): Observable<any> {
    return this.http.post<any>(`${this.backoffice_url}auth/login`, data).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  requestPasswordReset(agentCode: string): Observable<any> {
    return this.http.post<any>(`${this.api_url}auth/forgot-password`, { agent_code: agentCode }).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  sendValidationCode(username: string): Observable<any> {
    return this.http.get<any>(`${this.api_url}auth/send-validation-code/${username}`).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  checkValidationCode(data: { username: string, code: string }): Observable<any> {
    return this.http.post<any>(`${this.api_url}auth/check-validation-code`, data).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  /** Handle Http operation that failed */
  private handleError(error: any) {
    console.error('An error occurred:', error);
    // Vérifier l'expiration du token AVANT de créer une nouvelle erreur
    // isTokenExpiredPayload(error.error || error);
    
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
