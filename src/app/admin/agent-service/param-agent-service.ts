import { createReadStream } from 'fs';
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard'; 

@Injectable({
  providedIn: 'root',
})
export class ParamAgentService {
    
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

  get_param_agents(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/param-agent/get-by-page`, data, { headers: this.header }).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }
  create_param_agent(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/param-agent/create`, data, { headers: this.header }).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  update_param_agent(data: any): Observable<any> {
    return this.http.put<any>(`${this.api_url}gestion/param-agent/update`, data, { headers: this.header }).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }
  activate_or_disable_param_agent(data: any): Observable<any> {
    return this.http.put<any>(`${this.api_url}gestion/param-agent/activate-or-disable`, data, { headers: this.header }).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  private handleError(error: any) {
    console.error('An error occurred:', error);
    return throwError(() => new Error(error.message));
  }
}
