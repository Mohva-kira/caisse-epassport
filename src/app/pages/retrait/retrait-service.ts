import { Injectable } from '@angular/core';
import { apiurl } from '../../constants/fields';
import { currentUser, getHeaders } from '../../constants/state';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class RetraitService {

  private api_url = apiurl; // Remplace par l'URL de ton API

  user = currentUser()
  
  header = getHeaders()

  constructor( private http: HttpClient ) { 

  }

  
  
}
