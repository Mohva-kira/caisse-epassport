import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser, getAuthToken, getHeaders } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class TransfertService {
  private api_url = apiurl; // Remplace par l'URL de ton API
  private api_url_back = api_backoffice_url 

  user = currentUser()
  
  header = getHeaders()

  constructor( private http: HttpClient ) { }

  make_transfert(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}operation/make-transfer`, 
      data,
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
