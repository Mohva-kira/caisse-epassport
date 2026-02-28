import { Injectable } from '@angular/core';
import { currentUser, getHeaders } from '../../constants/state';
import { apiurl } from '../../constants/fields';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';
import { isTokenExpiredPayload } from '../../auth-guard';

@Injectable({
  providedIn: 'root'
})
export class AchatCreditService {
    private api_url = apiurl; // Remplace par l'URL de ton API
  
    user = currentUser()
    
    header = getHeaders()
    constructor( private http: HttpClient ) { 

    }

    buy_credit(data: any){
      return this.http.post<any>(`${this.api_url}operation/buy-credit`, 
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
