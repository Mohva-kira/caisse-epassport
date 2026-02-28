
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard'; 

@Injectable({
  providedIn: 'root',
})
export class TypePiecesService {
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

  getTypePieces(): Observable<any> {
    return this.http.get<any>(`${this.api_url}opening-account/get-type-pieces`, { headers: this.header } ).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  createTypePiece(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}opening-account/create-type-piece`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }
  updateTypePiece(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}opening-account/create-type-piece`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }
  deleteTypePiece(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}opening-account/delete-piece-type`, data, { headers: this.header } ).pipe(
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




















