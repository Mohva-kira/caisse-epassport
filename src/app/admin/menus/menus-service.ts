import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

import { apiurl } from '../../constants/fields';
import { currentUser } from '../../constants/state';
@Injectable({ providedIn: 'root' })
export class MenusService {
  private api_url = apiurl; // ...existing code...

   user = currentUser()
    header = {
      'content-type': 'application/json',
      Accept: 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      Authorization: `Bearer ${this.user.token}`
    }


  constructor(private http: HttpClient) {}

  /** GET: Get all menus */
  getMenus(): Observable<any> {
    return this.http
      .get<any>(`${this.api_url}gestion/menu/get-all`, { headers: this.header })
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }

  getMenusByRole(roleId: number): Observable<any> {
    return this.http
        .get<any>(`${this.api_url}gestion/menu/get-menus-by-role/${roleId}`, { headers: this.header })
      .pipe(
        map((response: any) => response),
        catchError(this.handleError)
      );
  }
  /** POST: Add a new menu */
  addMenu(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/menu/create`, data, {
      headers: this.header
    }).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  updateMenu(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/menu/update`, data, {
      headers: this.header
    }).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }

  activate_desactivate_menu(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/menu/activate-or-disable`, data, {
      headers: this.header
    }).pipe(
      map((response: any) => response),
      catchError(this.handleError)
    );
  }


  /** Handle Http menus that failed */
  private handleError(error: any) {
    // conserver le comportement existant tout en renvoyant un Observable d'erreur
    console.error('API error', error);
    return throwError(  new Error(
      (error.error?.message ? `${error.error.message}` : '' )
     ));
  }
}
