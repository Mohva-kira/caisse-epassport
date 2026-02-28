import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-my-account',
  imports: [],
  standalone: true,
  templateUrl: './my-account.html',
  styleUrl: './my-account.css'
})
export class MyAccount {
@Input() userData: any;

constructor() { }

isBalanceVisible: boolean = false;
isRevenueVisible: boolean = false;
ngOnInit() {

  console.log('les données utilisateurs',this.userData);
}

formatNumber(num: number): string {
  return num?.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

handleBalanceVisibility() {
  this.isBalanceVisible = !this.isBalanceVisible;
}

handleBalanceVisibilityRevenue() {
  this.isRevenueVisible = !this.isRevenueVisible;
}

}
