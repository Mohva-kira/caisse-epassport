import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { LoginService } from './login-service';
import { FormsModule, ReactiveFormsModule, UntypedFormBuilder, Validators, FormControl, } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ToastService } from '../toast-component/toats-service';
import { ForgotPasswordModal } from '../forgot-password-modal/forgot-password-modal';
import { MatDialog } from '@angular/material/dialog';
import { Direction } from '@angular/cdk/bidi';

@Component({
  selector: 'app-login',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ForgotPasswordModal
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnDestroy {
  constructor(
    private router: Router,
    private loginService: LoginService,
    private formBuilder: UntypedFormBuilder, 
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog
  ) {}


  myForm!: any ;
  errorMessage: string = '';
  loading: boolean = false;
  hidePassword: boolean = true;
  rememberMe: boolean = false;
  showForgotPassword: boolean = false;
  showCreateAccount: boolean = false;
  submitted = false;
  error = '';
  
  // Système de blocage après 3 tentatives
  failedAttempts: number = 0;
  isBlocked: boolean = false;
  blockTimeRemaining: number = 0; // en secondes
  private blockInterval: any = null;
  private readonly MAX_ATTEMPTS = 4;
  private readonly BLOCK_DURATION = 90; // 2 minutes en secondes


  ngOnInit(): void {

    this.myForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
      user_type: ['AGENT', Validators.required],
    });

    // Vérifier si l'utilisateur est déjà connecté
    const currentUser = localStorage.getItem('agencyUser');
    if (currentUser) {
      this.router.navigate(['/dashboard']);
    }

    // Vérifier l'état de blocage depuis localStorage
    this.checkBlockStatus();
  }

  ngOnDestroy(): void {
    // Nettoyer l'intervalle si le composant est détruit
    if (this.blockInterval) {
      clearInterval(this.blockInterval);
    }
  }

  checkBlockStatus(): void {
    const blockData = localStorage.getItem('loginBlockData');
    if (blockData) {
      const { attempts, blockUntil } = JSON.parse(blockData);
      this.failedAttempts = attempts || 0;
      
      if (blockUntil) {
        const now = Date.now();
        const blockUntilTime = parseInt(blockUntil);
        
        if (blockUntilTime > now) {
          // Le blocage est encore actif
          this.isBlocked = true;
          this.blockTimeRemaining = Math.ceil((blockUntilTime - now) / 1000);
          this.startBlockTimer();
        } else {
          // Le blocage a expiré
          this.clearBlockData();
        }
      }
    }
  }

  incrementFailedAttempts(): void {
    this.failedAttempts++;
    localStorage.setItem('loginBlockData', JSON.stringify({
      attempts: this.failedAttempts,
      blockUntil: null
    }));

    if (this.failedAttempts >= this.MAX_ATTEMPTS) {
      this.blockLogin();
    }
  }

  blockLogin(): void {
    this.isBlocked = true;
    this.blockTimeRemaining = this.BLOCK_DURATION;
    const blockUntil = Date.now() + (this.BLOCK_DURATION * 1000);
    
    localStorage.setItem('loginBlockData', JSON.stringify({
      attempts: this.failedAttempts,
      blockUntil: blockUntil.toString()
    }));

    this.startBlockTimer();
    this.toastService.show(`Trop de tentatives échouées. Veuillez attendre ${this.BLOCK_DURATION} secondes.`, 'error');
  }

  startBlockTimer(): void {
    if (this.blockInterval) {
      clearInterval(this.blockInterval);
    }

    this.blockInterval = setInterval(() => {
      this.blockTimeRemaining--;
      this.cdr.detectChanges();

      if (this.blockTimeRemaining <= 0) {
        this.clearBlockData();
      }
    }, 1000);
  }

  clearBlockData(): void {
    this.isBlocked = false;
    this.failedAttempts = 0;
    this.blockTimeRemaining = 0;
    localStorage.removeItem('loginBlockData');
    
    if (this.blockInterval) {
      clearInterval(this.blockInterval);
      this.blockInterval = null;
    }
    
    this.cdr.detectChanges();
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  // Getters pour faciliter l'accès aux contrôles dans le template


  sendLogin(e: any) {
    e.preventDefault();
    
    // Vérifier si le login est bloqué
    if (this.isBlocked) {
      this.toastService.show(`Trop de tentatives échouées. Veuillez attendre ${this.formatTime(this.blockTimeRemaining)}.`, 'error');
      return;
    }

    this.errorMessage = '';
    console.log('Form submitted');
    console.log('Tentative de connexion avec', this.username?.value, this.password);
    if (!this.username || !this.password) {
      this.errorMessage = 'Veuillez remplir tous les champs.';
      return;
    }

    this.loading = true;

    // Simuler une requête d'authentification
    setTimeout(() => {
      this.loading = false;
      if (this.username && this.password) {
        console.log('Authentification réussie pour', this.username.value);
        // Authentification réussie, rediriger vers le tableau de bord
        let data : any = { username: this.username.value, password: this.password.value };

        // if(data.username.includes('@')){
        //  this.toastService.show('Seul les agents peuvent se connecter sur cette plateforme','error');
        //  this.loading = false;
        //   return;
        // }


        if(!data.username.includes('@')){
          this.toastService.show('Cette interface est destiné au personnel administratif','error');
          this.loading = false;
           return;
         }


        if(data.username.includes('@')){
          delete data.user_type
          

          this.loginService.login(data).subscribe({
            next: (res) => {
              if (res.data) {
                console.log('reponses', res);
             
                setTimeout(() => {
                  if(res.code !== 200) {
                    this.error = res.message;
                    this.loading = false;
                    // Incrémenter les tentatives échouées
                    this.incrementFailedAttempts();
                    return;
                  }
                  this.toastService.show('Connexion réussie !','success');
                  localStorage.setItem('agencyUser', JSON.stringify(res.data));
                  
                  // Réinitialiser les tentatives échouées en cas de succès
                  this.clearBlockData();
                  
                  this.loading = false;
  
                  const myRole = res.data.role.name;
                  if(myRole === 'ADMIN'){
                    this.router.navigate(['admin/dashboard']);
                    return;
                  }
                  if(myRole === 'AGENT'){
                    this.router.navigate(['dashboard']);
                    return;
                  }
                 return;
  

                }, 1000);
              } else {
                // Pas de données dans la réponse, considérer comme échec
                this.loading = false;
                this.incrementFailedAttempts();
              }
            },
            error: (error) => {
              this.toastService.error("Erreur de connexion, veuillez réessayer.");
              this.cdr.detectChanges();
              console.error('Erreur lors de la connexion:', error);
              this.loading = false;
              
              // Incrémenter les tentatives échouées
              this.incrementFailedAttempts();
            },
          });
          return
        }


        // this.loginService.login(data).subscribe({
        //   next: (res) => {
        //     if (res.data) {
        //       console.log('reponses', res);
        //       setTimeout(() => {
        //         if(res.code !== 200) {
        //           this.error = res.message;
        //           this.loading = false;
        //           // Incrémenter les tentatives échouées
        //           this.incrementFailedAttempts();
        //           return;
        //         }
        //         this.toastService.show('Connexion réussie !','success');
        //         localStorage.setItem('agencyUser', JSON.stringify(res.data));
                
        //         // Réinitialiser les tentatives échouées en cas de succès
        //         this.clearBlockData();
                
        //         this.loading = false;

        //         this.router.navigate(['/dashboard']);

        //         return;
        //       }, 1000);
        //     } else {
        //       // Pas de données dans la réponse, considérer comme échec
        //       this.loading = false;
        //       this.incrementFailedAttempts();
        //     }
        //   },
        //   error: (error) => {
        //     this.toastService.error("Erreur de connexion, veuillez réessayer.");
        //     this.cdr.detectChanges();
        //     console.error('Erreur lors de la connexion:', error);
        //     this.loading = false;
            
        //     // Incrémenter les tentatives échouées
        //     this.incrementFailedAttempts();
        //   },
        // });
    
      } else {
        // Échec de l'authentification
        this.errorMessage = "Nom d'utilisateur ou mot de passe incorrect.";
      }
    }, 1500);
  }

  get username() { return this.myForm.get('username'); }
  get password() { return this.myForm.get('password'); }

  openForgotPassword(): void {
    let varDirection: Direction;
    if (localStorage.getItem('isRtl') === 'true') {
      varDirection = 'rtl';
    } else {
      varDirection = 'ltr';
    }
    this.dialog.open(ForgotPasswordModal, {

      
      maxWidth: '100vw',
      data: {
        username: this.username.value
      },
      direction: varDirection,
      autoFocus: false,

    });
  }

}
