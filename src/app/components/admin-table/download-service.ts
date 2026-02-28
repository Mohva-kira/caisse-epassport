import { Injectable } from '@angular/core';
import { api_backoffice_url } from '../../constants/fields';
import { currentUser } from '../../constants/state';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';
import { isTokenExpiredPayload } from '../../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class DownloadService {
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


  getDownloadableFiles(data: any) {
    return this.http.get<any>(`${this.api_url}donwnload/${data?.folder}/${data?.filename}`, 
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
