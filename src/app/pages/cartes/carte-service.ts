import { Injectable } from '@angular/core';
import { currentUser, getHeaders } from '../../constants/state';
import { apiurl } from '../../constants/fields';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { LoginService } from './../../components/login/login-service';
import { catchError, map, throwError } from 'rxjs';
import { isTokenExpiredPayload } from '../../auth-guard';


@Injectable({
  providedIn: 'root'
})
export class CarteService {
  private api_url = apiurl; // Remplace par l'URL de ton API
  
    user = currentUser()
    
    header = getHeaders()
    constructor( private http: HttpClient ) { }
    getTypes() {
      return this.http.get(`${this.api_url}type-carte/get-all`, { headers: this.header }).pipe(
            map((response: any) => {
              return response; // return response from API
            }),
            catchError(this.handleError)
          );
    }

    make_card_recharge(data: any) {
      return this.http.post(`${this.api_url}operation/make-card-recharge`, data, { headers: this.header }).pipe(
        map((response: any) => {
          return response; // return response from API
        }),
        catchError(this.handleError)
      );
    }


    createCarte(data: any) {
      return this.http.post(`${this.api_url}type-carte/create`, data, { headers: this.header }).pipe(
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
    let errorMessage = 'Une erreur inconnue est survenue!';
    if (error?.error instanceof ErrorEvent) {
      // Erreur côté client ou réseau
      errorMessage = `Erreur: ${error.error.message}`;
    } else {
      // Erreur côté serveur - utiliser le message de l'API si disponible
      errorMessage = error?.error?.message || error?.message || `Erreur Code: ${error?.status}\nMessage: ${error?.message || 'Erreur inconnue'}`;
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
