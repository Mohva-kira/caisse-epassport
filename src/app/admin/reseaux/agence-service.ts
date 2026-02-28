import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { api_backoffice_url, apiurl } from '../../constants/fields';
import { catchError, map, Observable, throwError } from 'rxjs';
import { currentUser } from '../../constants/state';
import { isTokenExpiredPayload } from '../../auth-guard'; 


@Injectable({
  providedIn: 'root'
})
export class AgenceService {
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


  /** POST: Add a new doctor */
  create_agence(data: any): Observable<any> {
    console.log(this.user)
    return this.http.post<any>(`${this.api_url}gestion/agence/create`, 
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_agences(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/agence/get-by-page`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_agent_by_type(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}agent/get-agents-by-type`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_sub_agents_by_agent(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}agent/get-sub-agents-by-agent`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  create_agent(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/agent/create-agent`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_total_amount_by_zone_by_agent(data: any): Observable<any> {
    return this.http.get<any>(`${this.api_url}operation/get-total-amount-by-zone`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_nb_operations_grouped_services(): Observable<any> {
    return this.http.get<any>(`${this.api_url}operation/get-nb-operation-grouped-by-service`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_total_amount_by_zone(): Observable<any> {
    return this.http.get<any>(`${this.api_url}operation/get-total-amount-by-zone`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }
  
  activate_or_disable_agent(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/agence/activate-or-disable`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  add_zone_to_agent(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}agent/add-zone-to-agent`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_total_activated_agents(): Observable<any> {
    return this.http.get<any>(`${this.api_url}agent/get-total-activated`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  activate_or_disable_zone(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}zone/activate-or-disable`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }
  get_zones_by_agent(): Observable<any> {

    return this.http.get<any>(`${this.api_url}zone/get-all`,  { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  create_zone(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}zone/create-zone`, data, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  
  activate_or_disable_country(id: number): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/country/activate-or-disable`, { id }, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  // Villes endpoints
  get_towns(): Observable<any> {
    return this.http.get<any>(`${this.api_url}zone/get-towns`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  get_villes_by_pays(pays_id: number): Observable<any> {
    return this.http.get<any>(`${this.api_url}zone/get-by-pays/${pays_id}`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  

 
  delete_ville(id: number): Observable<any> {
    return this.http.delete<any>(`${this.api_url}zone/activate-or-disable-town`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  // Communes endpoints
  get_communes(): Observable<any> {
    return this.http.get<any>(`${this.api_url}zone/get-communes`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  get_communes_by_ville(ville_id: number): Observable<any> {
    return this.http.get<any>(`${this.api_url}commune/get-by-ville/${ville_id}`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  

  delete_commune(id: number): Observable<any> {
    return this.http.delete<any>(`${this.api_url}commune/delete/${id}`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  // Quartiers endpoints
  get_quartiers(): Observable<any> {
    return this.http.get<any>(`${this.api_url}zone/get-quartires`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

  get_quartiers_by_commune(commune_id: number): Observable<any> {
    return this.http.get<any>(`${this.api_url}zone/get-quartier-by-commune/${commune_id}`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }

 

 
  delete_quartier(id: number): Observable<any> {
    return this.http.delete<any>(`${this.api_url}zone/activate-or-disable-quartier`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response;
      }),
      catchError(this.handleError)
    );
  }


 create_country(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/country/create`, 
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_countries(): Observable<any> {
    return this.http.get<any>(`${this.api_url}gestion/country/get-all`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }


  create_currency(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/currency/create`, 
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  get_currencies(): Observable<any> {
    return this.http.get<any>(`${this.api_url}gestion/currency/get-all`, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  activate_or_disable_currency(id: number): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/currency/activate-or-disable`, { id }, { headers: this.header } ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }


  
  create_town(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}gestion/town/create`, 
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }


  create_communes(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}zone/create-commune`, 
      data,
      { headers: this.header }
    ).pipe(
      map((response: any) => {
        return response; // return response from API
      }),
      catchError(this.handleError)
    );
  }

  create_quartier(data: any): Observable<any> {
    return this.http.post<any>(`${this.api_url}zone/create-quartier`, 
      data,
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
