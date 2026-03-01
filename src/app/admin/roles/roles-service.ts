
import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard'; 

@Injectable({
  providedIn: 'root',
})
export class RolesService {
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

  getRoles(): Observable<any> {
      return this.http.get<any>(`${this.api_url}auth/role/get-all`, { headers: this.header } ).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  createRole(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}auth/role/create`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }
  updateRole(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}auth/role/update`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  addMenuToRole(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/menu/add-menu-to-role`, data, { headers: this.header } ).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  getMenusByRole(roleId: number): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/menu/get-by-role/${roleId}`, {id: roleId}, { headers: this.header } ).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  deleteRole(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}auth/role/activate-or-disable  `, data, { headers: this.header } ).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    return throwError(() => new Error(error.error.message));
  }
}




















