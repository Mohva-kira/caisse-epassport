import { Injectable } from '@angular/core';
import { apiurl } from '../constants/fields';
import { currentUser, getHeaders } from '../constants/state';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class VoucherService {
  private api_url = apiurl; // Remplace par l'URL de ton API

  user = currentUser()
  
  header = getHeaders()

  constructor( private http: HttpClient ) { }

  consume_voucher(data: any){
    return this.http.post<any>(`${this.api_url}voucher/consume-voucher`, 
      data,
      { headers: this.header }
    )
  }

  get_voucher_infos(data: any){
    return this.http.get<any>(`${this.api_url}voucher/get-voucher-info/${data}`, 
      { headers: this.header }
    )
  }

  // get_voucher_by_client(data: any){
  //   return this.http.get<any>(`${this.api_url}voucher/get-vouchers-by-client/${data.client_id}/${data.status}`, 
  //     { headers: this.header }
  //   )
  // }


}
