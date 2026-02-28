import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Auth } from '../pages/auth/auth';



const routes: Routes = [
  { path: '', redirectTo: '', pathMatch: 'full' },
  { path: 'auth', component: Auth }
 // défaut = login
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuthRoutingModule { }
