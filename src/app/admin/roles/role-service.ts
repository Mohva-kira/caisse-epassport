import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser } from '../../constants/state';


@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private api_url = apiurl; // Remplace par l'URL de ton API
  currentUser = currentUser()
  private headers = {
    'content-type': 'application/json',
    Accept: 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    Authorization: `Bearer ${this.currentUser.token}`
  }
  ;
  constructor( private http: HttpClient ) { }

  getRoles(): Observable<any> {
    return this.http.get<any>(`${this.api_url}auth/role/get-all`, 
      {
        headers: this.headers
      }
      
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );

  }

  addMenuToRole(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/menu/add-menu-to-role`, data,  {
      headers: this.headers
    }).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  getMenusByRole(roleId: number): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/menu/get-by-role/${roleId}`, {id: roleId},
      {
        headers: this.headers
      }
      
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }


  // create role
  createRole(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}auth/role/create`, data,  {
      headers: this.headers
    }).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  activate_desactivate_role( data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}auth/role/activate-or-disable`, data,  {
      headers: this.headers
    }).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }
  /** Handle Http operation that failed */

  private handleError(error: HttpErrorResponse) {
    console.error('An error occurred:', error);
    return throwError(
      () =>
        new Error(
          (error.error?.message ? `${error.error.message}` : '' )
         )
    );
  }


}
