import { Injectable } from '@angular/core';
import { apiurl, api_backoffice_url } from '../constants/fields';

import { HttpClient } from '@angular/common/http';
import { currentUser, getHeaders } from '../constants/state';

@Injectable({
  providedIn: 'root'
})
export class ServicesService {
    private api_url = apiurl; // Remplace par l'URL de ton API
    private api_backoffice = api_backoffice_url; // Remplace par l'URL de ton API
    user = currentUser()
    header = getHeaders()
    constructor( private http: HttpClient ) { }


    get_services(id: any){
      return this.http.get<any>(`${this.api_url}agency-service/get-services-with-amount/${id}`,
        { headers: this.header }
      )
    }

    get_services_all(){
      return this.http.get<any>(`${this.api_url}agency-service/get-all`,
        { headers: this.header }
      )
    }

    get_services_backoffice_all(){
      return this.http.get<any>(`${this.api_backoffice}agency-service/get-all`,
        { headers: this.header }
      )
    }

    get_services_backoffice(id: any){
      return this.http.get<any>(`${this.api_backoffice}agency-service/get-services-with-amount/${id}`,
        { headers: this.header }
      )
    }


    



}
