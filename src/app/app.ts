import { ChangeDetectorRef, Component, Inject, inject, PLATFORM_ID, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter, map, mergeMap } from 'rxjs/operators';
import { Title } from '@angular/platform-browser';

import { Sidebar } from './components/sidebar/sidebar';
import { Navbar } from './components/navbar/navbar';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClientModule, provideHttpClient } from '@angular/common/http';
import { TauiToastComponent } from '@ngx-tailwind-ui/toast';
import { ToastService } from './components/toast-component/toats-service';
import { ToastComponent } from './components/toast-component/toast-component';
import { NgIconsModule } from '@ng-icons/core';
import { currentUser } from './constants/state';
import * as gremlins from 'gremlins.js';
const horde = gremlins.createHorde();
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Sidebar, Navbar, CommonModule, HttpClientModule, ToastComponent],

  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  pageTitle = '';
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private titleSvc = inject(Title);
  protected readonly title = signal('marchand');
  pathname: any;
  user: any = currentUser();
  toast = { message: '', type: 'success', show: false };
  constructor(
    @Inject(PLATFORM_ID) private platformId: any,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {
    this.router.events
      .pipe(
        filter((e) => e instanceof NavigationEnd),
        map(() => this.route),
        map((r) => {
          while (r.firstChild) r = r.firstChild;
          return r;
        }),
        mergeMap((r) => r.data)
      )
      .subscribe((data) => {
        this.pageTitle = data['title'] || '';
        const ne = data as NavigationEnd;
        this.pathname = ne && ne.urlAfterRedirects ? ne.urlAfterRedirects : (ne && ne.url) || this.router.url;
        try {
                    this.user = currentUser();
                  } catch (err) {
                    this.user = null;
                    console.error('Erreur lors de la récupération de l\'utilisateur courant:', err);
                  
          }

          try { this.cdr.markForCheck(); } catch (e) { /* noop */ }


        if (this.pageTitle) {
          this.titleSvc.setTitle(this.pageTitle + ' - Mon App');
        }
      });

    // Écouter les changements de route pour mettre à jour pathname
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.pathname = event.url;
      });


  }

  ngOnInit() {


  }
}
