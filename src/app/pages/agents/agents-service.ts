import { isAdmin } from './../../constants/fields';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard'; 

@Injectable({
  providedIn: 'root'
})
export class AgentsService {
  
  private api_url = apiurl; // Remplace par l'URL de ton API
  private api_url_back = api_backoffice_url

  user = currentUser()
  header = {
    'content-type': 'application/json',
    Accept: 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    Authorization: `Bearer ${this.user.token}`
  }


  
  constructor( private http: HttpClient ) { }

  /** POST: Add a new doctor */
  createAgent(data: any): Observable<any> {
    console.log(this.user)
    return this.http.post<any>(`${isAdmin ? this.api_url_back : this.api_url}gestion/agent/create`, 
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  create_sub_agent(data: any): Observable<any> {
    return this.http.post<any>(`${isAdmin ? this.api_url_back : this.api_url}agent/create-sub-agent`, 
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  validate_agent(data: any): Observable<any> {
    return this.http.post<any>(`${isAdmin ? this.api_url_back : this.api_url}agent/validate-sub-agent`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_agents(data: any): Observable<any> {
    return this.http.post<any>(`${isAdmin ? this.api_url_back : this.api_url}gestion/agent/get-by-page`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_agent_by_type(data: any): Observable<any> {
    return this.http.post<any>(`${isAdmin ? this.api_url_back : this.api_url}agent/get-agents-by-type`,data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_sub_agents_by_agent(data: any): Observable<any> {
    return this.http.post<any>(`${isAdmin ? this.api_url_back : this.api_url}agent/get-sub-agents-by-agent`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }
  activate_or_disable_agent(data: any): Observable<any> {
    return this.http.post<any>(`${isAdmin ? this.api_url_back : this.api_url}agent/activate-or-disable-agent`, data, { headers: this.header } ).pipe(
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
