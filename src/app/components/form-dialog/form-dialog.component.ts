import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Inject, Input, Output, OnDestroy } from '@angular/core';
import {
  FormArray,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule, MatDatepickerToggle } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogContent,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import {
  heroUser,
  heroCalendarDays,
  heroEnvelope,
  heroBanknotes,
  heroGlobeAlt,
  heroLockClosed,
  heroDocumentText,
  heroIdentification,
  heroMapPin,
  heroPhone,
  heroXMark,
  heroUsers,
  heroCheckCircle,
  heroCheck,
} from '@ng-icons/heroicons/outline';
import { ionToggleOutline, ionToggle } from '@ng-icons/ionicons';

export interface DialogData {
  id: number;
  action: string;
  distributeurs: any;
  fields: any;
  onFunctionCall: Function;
}

@Component({
  selector: 'app-all-fields-form-dialog',
  templateUrl: './form-dialog.component.html',
  styleUrls: ['./form-dialog.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatDialogContent,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatDatepickerToggle,
    MatDatepickerModule,
    NgIconComponent,
  ],
  providers: [
    MatDatepickerModule,
    provideIcons({
      heroUser,
      heroCalendarDays,
      heroEnvelope,
      heroBanknotes,
      heroPhone,
      heroMapPin,
      heroIdentification,
      heroDocumentText,
      heroLockClosed,
      heroGlobeAlt,
      heroXMark,
      ionToggleOutline,
      ionToggle,
      heroUsers,
      heroCheckCircle,
      heroCheck,
    }),
  ],
})
export class AllFieldsFormComponent implements OnDestroy {
  myForm!: any;
  action: string;
  dialogTitle: string;
  distributeurForm: UntypedFormGroup;
  distributeurs: any;
  distAccount: any;
  
  @Input() fields: any;
  @Input() isLoading: boolean = false;
  @Input() formData: any; // Pour recevoir les données quand utilisé comme composant enfant
  
  accounts: any;
  fileToUpload: any = {}; // Variable pour stocker le fichier téléchargé
  selectedFiles: { [key: string]: File } = {}; // Stocker les fichiers sélectionnés par fieldId
  tabs: any;
  @Input() formTabs: any;
  @Input() step: number = 0;
  @Input() formStep: number = 0;
  clientAccount: any;
  isRemettant: boolean = false;
  voucherData: any = null; // Stocker les données du voucher pour validation
  isVoucherValid: boolean = false; // Suivre l'état de validation du voucher
  pathname: string = window.location.pathname.includes('agency_banking')
    ? window.location.pathname.split('/')[3]
    : window.location.pathname.split('/')[2];
  myData: any;
  remettantInfos: any = {
    firstname: '',
    lastname: '',
    phone_number: '',
  };

  isValid: boolean = false;

  // propriété calculée pour le template (évite appels de fonctions)
  isLoadingOrStep2: boolean = false;
  isNotLoadingOrStep2: boolean = true;
  isSubmitDisabled: boolean = false;
  isClientDataLoading: boolean = true;

  @Output() formSubmit = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();
  
  // Pour gérer les subscriptions et éviter les memory leaks
  private destroy$ = new Subject<void>();
  private voucherCheckDebounce$ = new Subject<string>();
  constructor(
    public dialogRef: MatDialogRef<AllFieldsFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    // public distributeurService: DistributeursService,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    // Si utilisé comme dialog, utiliser MAT_DIALOG_DATA
    // Sinon, les données seront passées via @Input() formData
    if (this.data) {
      this.action = this.data.action ?? 'add';
      this.dialogTitle = this.data.title ? this.data.title : this.action === 'edit' ? 'Mise à jour' : 'Nouveau';
      this.step = this.data.step ? this.data.step : null;
      this.distributeurs = this.action === 'edit' ? this.data.distributeurs : {}; // Initialise les données du distributeur
      this.myData = this.data.distributeurs;
      this.clientAccount = this.data.clientAccount ? this.data.clientAccount : null;
      this.distributeurForm = this.createContactForm(); // Crée le formulaire avec les données
      this.tabs = this.data.tabs ? this.data.tabs : [];
      this.formStep = this.data.formStep ? this.data.formStep : null;

      if (this.fields && this.fields.length > 0) {
        this.data.fields = this.fields;
      }
    } else {
      // Initialisation par défaut si pas de data
      this.action = 'add';
      this.dialogTitle = 'Nouveau';
      this.distributeurs = {};
      this.distributeurForm = this.fb.group({});
    }
  }

  triggerParentFunction(data: any) {
    if (this.data.onFunctionCall) {
      this.data.onFunctionCall(data); // Appelle la fonction du composant parent
    }
  }


  ngAfterViewInit(): void {
    // Calculer/déférer les flags après le premier cycle pour éviter NG0100
    this.distAccount = this.data.distributeurs?.r_comptes;
    this.clientAccount = this.data.clientAccount ? this.data.clientAccount : null;
    this.isClientDataLoading = false;

    // console.log('pathname', this.pathname);
    Promise.resolve().then(() => {
      this.updateComputedFlags();
      try {
        this.cdr.detectChanges();
      } catch (e) {
        /* noop */
      }
    });
  }

  updateComputedFlags() {
    this.isSubmitDisabled = this.isLoadingOrStep2 || !this.isValid;
  }

  /**
   * Construit les validateurs pour un champ donné
   */
  private buildValidators(field: any): any[] {
    const validators: any[] = field.required ? [Validators.required] : [];
    
    if (field.minLength) {
      validators.push(Validators.minLength(field.minLength));
    }
    if (field.maxLength) {
      validators.push(Validators.maxLength(field.maxLength));
    }
    if (field.pattern) {
      validators.push(Validators.pattern(field.pattern));
    }
    if (field.min !== undefined) {
      validators.push(Validators.min(field.min));
    }
    if (field.max !== undefined) {
      validators.push(Validators.max(field.max));
    }
    
    if (field.type === 'email') {
      validators.push(Validators.email);
    }
    
    if (field.type === 'tel' || field.field_id?.includes('phone')) {
      if (!field.minLength && !field.maxLength && !field.pattern) {
        validators.push(Validators.minLength(8));
        validators.push(Validators.maxLength(10));
        validators.push(Validators.pattern('^[0-9]{8,10}$'));
      }
    }
    
    if ((field.type === 'text' || field.type === 'textarea') && !field.maxLength) {
      validators.push(Validators.maxLength(200));
    }
    
    return validators;
  }

  getArrayFields(field: any) {
    return field.fields || [];
  }

  addArrayElement(field: any) {
    let arrayControl = this.distributeurForm.get(field.field_id);
    
    // Si le contrôle n'existe pas ou n'est pas un FormArray, le créer
    if (!arrayControl || !(arrayControl instanceof FormArray)) {
      arrayControl = this.fb.array([]);
      this.distributeurForm.setControl(field.field_id, arrayControl);
    }
    
    // Créer un nouveau FormGroup avec tous les champs enfants
    const groupControls: { [key: string]: any } = {};
    const arrayFields = this.getArrayFields(field);
    
    if (arrayFields && arrayFields.length > 0) {
      arrayFields.forEach((subField: any) => {
        const defaultValue = subField.default !== undefined ? subField.default : '';
        const subValidators = this.buildValidators(subField);
        groupControls[subField.field_id] = new FormControl(defaultValue, subValidators);
      });
    }
    
    // Ajouter le nouveau FormGroup au FormArray
    (arrayControl as FormArray).push(this.fb.group(groupControls));
    this.cdr.detectChanges();
  }

  removeArrayElement(field: any, index: number) {
    const arrayControl = this.distributeurForm.get(field.field_id);
    if (arrayControl && arrayControl instanceof FormArray) {
      arrayControl.removeAt(index);
      this.cdr.detectChanges();
    }
  }

  getArrayControls(field: any) {
    const arrayControl = this.distributeurForm.get(field.field_id);
    if (arrayControl && arrayControl instanceof FormArray) {
      return arrayControl.controls;
    }
    return [];
  }

  onFormNext(data: any) {
    // console.log('on form next', data);
    if (this.data.onNextCall) {
      this.data.onNextCall(data); // Appelle la fonction du composant parent
    }else{
      if (this.data.onFunctionCall) {
        this.data.onFunctionCall(data); // Appelle la fonction du composant parent
      }
    }
  }

  renderLabel(): string {
    // console.log('render label', this.step, this.action);
    console.log('step', this.step);
    if(this.step === undefined || this.step === null) {
      if(this.action === 'add') {
        return 'Enregistrer';
      } else {
        return 'Mettre à jour';
      }
    }
    let label =
      this.step === 2
        ? 'Vérifier'
        : this.step < 2 && this.step >= 0
        ? 'Suivant'
        : this.action === 'add'
        ? 'Enregistrer'
        : 'Mettre à jour';

    return label;
  }
  onPrevious() {
    // console.log('on previous step', this.data);
    if (this.data.onPreviousCall) {
      // Passer les données actuelles du formulaire
      const currentFormData = this.distributeurForm.value;
      this.data.onPreviousCall(currentFormData); // Appelle la fonction du composant parent avec les données
    } else {
      // Si pas de callback, simplement décrémenter le step localement
      if (this.step > 0) {
        this.step--;
        this.cdr.detectChanges();
      }
    }
  }

  handleFileInput(files: FileList) {
    this.fileToUpload = files.item(0);
  }

  isVlaid() {
    if ((!this.distributeurForm.valid && this.step !== 2) || this.isLoading) {
      return false;
    }

    return true;
  }
  isLoadingOrStep2fun() {
    this.isLoadingOrStep2 = this.isLoading && this.step !== 2;
    this.isNotLoadingOrStep2 = !this.isLoading && this.step !== 2;
  }

  ngOnInit() {
    // Si formData est fourni (composant enfant), l'utiliser à la place de data
    if (this.formData && !this.data) {
      this.data = this.formData;
      this.action = this.data.action ?? 'add';
      this.dialogTitle = this.data.title ? this.data.title : this.action === 'edit' ? 'Mise à jour' : 'Nouveau';
      this.step = this.data.step ? this.data.step : null;
      this.distributeurs = this.action === 'edit' ? (this.data.distributeurs || {}) : {};
      this.myData = this.data.distributeurs;
      this.clientAccount = this.data.clientAccount ? this.data.clientAccount : null;
      this.tabs = this.data.tabs ? this.data.tabs : [];
      this.formStep = this.data.formStep ? this.data.formStep : null;
    }
    
    // Si data existe déjà (via MAT_DIALOG_DATA), mettre à jour distributeurs si nécessaire
    if (this.data && this.action === 'edit' && this.data.distributeurs) {
      this.distributeurs = this.data.distributeurs;
      this.myData = this.data.distributeurs;
    }
    
    this.distAccount = this.data?.distributeurs?.r_comptes;
    
    console.log('FormDialog ngOnInit - Action:', this.action);
    console.log('FormDialog ngOnInit - Distributeurs:', this.distributeurs);
    console.log('FormDialog ngOnInit - Fields:', this.fields);
    
    if (this.fields && this.fields.length > 0) {
      if (this.data) {
        this.data.fields = this.fields;
      }
    }
    
    // Recréer le formulaire si nécessaire
    if (!this.distributeurForm || Object.keys(this.distributeurForm.controls).length === 0) {
      this.distributeurForm = this.createContactForm();
    }
    
    // Écouter les changements sur le champ voucherCode pour appeler automatiquement checkVoucher
    this.setupVoucherCodeListener();
    
    this.cdr.detectChanges();
    this.cdr.markForCheck();
  }

  /**
   * Configure l'écoute automatique du champ voucherCode
   */
  private setupVoucherCodeListener(): void {
    // Attendre que le formulaire soit créé
    setTimeout(() => {
      // Vérifier si le champ voucherCode existe dans le formulaire
      const voucherCodeControl = this.distributeurForm?.get('voucherCode');
      const checkAliasCall = this.data?.checkAliasCall;
      
      if (voucherCodeControl && checkAliasCall) {
        // Écouter les changements avec debounce pour éviter trop d'appels
        voucherCodeControl.valueChanges
          .pipe(
            debounceTime(800), // Attendre 800ms après la dernière saisie
            distinctUntilChanged(), // Ne déclencher que si la valeur a changé
            takeUntil(this.destroy$) // Nettoyer la subscription
          )
          .subscribe((value: string) => {
            // Réinitialiser l'état de validation quand le champ change
            const voucherCodeControl = this.distributeurForm?.get('voucherCode');
            if (voucherCodeControl) {
              voucherCodeControl.setErrors(null); // Nettoyer les erreurs précédentes
            }
            
            // Vérifier que la valeur n'est pas vide et a une longueur minimale
            if (value && value.trim().length >= 3) {
              // Passer une fonction de callback pour stocker les données du voucher
              const callback = (voucherData: any) => {
                if (voucherData) {
                  // Stocker les données du voucher sans mettre à jour le champ amount
                  this.voucherData = voucherData;
                  this.isVoucherValid = true; // Marquer le voucher comme valide
                  
                  // Nettoyer les erreurs du champ voucherCode
                  if (voucherCodeControl) {
                    voucherCodeControl.setErrors(null);
                  }
                  
                  // Marquer automatiquement le champ amount comme touché pour afficher le message d'avertissement
                  // même si l'utilisateur n'a pas encore interagi avec le champ
                  const amountControl = this.distributeurForm?.get('amount');
                  if (amountControl) {
                    // Marquer le champ comme touché pour afficher le message d'avertissement
                    // dès que le voucher est récupéré
                    amountControl.markAsTouched();
                  }
                  
                  // Déclencher la détection de changements pour mettre à jour l'affichage
                  // et rafraîchir le formulaire pour afficher le message d'avertissement
                  this.cdr.detectChanges();
                  this.cdr.markForCheck();
                } else {
                  // Réinitialiser si le voucher est invalide
                  this.voucherData = null;
                  this.isVoucherValid = false; // Marquer le voucher comme invalide
                  this.cdr.detectChanges();
                  this.cdr.markForCheck();
                }
              };
              
              // Appeler checkVoucher automatiquement avec le callback
              checkAliasCall(value.trim(), callback);
            } else {
              // Réinitialiser si le code est trop court
              this.voucherData = null;
              this.isVoucherValid = false; // Marquer le voucher comme invalide
              this.cdr.detectChanges();
              this.cdr.markForCheck();
            }
          });
      }
      
      // Écouter les changements sur le champ amount pour vérifier s'il correspond au montant du voucher
      const amountControl = this.distributeurForm?.get('amount');
      if (amountControl) {
        amountControl.valueChanges
          .pipe(
            debounceTime(300),
            distinctUntilChanged(),
            takeUntil(this.destroy$)
          )
          .subscribe(() => {
            // Marquer le champ comme touché pour afficher le message d'avertissement
            // dès que l'utilisateur saisit un montant
            if (this.voucherData) {
              amountControl.markAsTouched();
            }
            this.cdr.detectChanges();
            this.cdr.markForCheck();
          });
      }
    }, 100);
  }

  /**
   * Vérifie si le montant saisi correspond au montant du voucher
   */
  hasAmountMismatch(): boolean {
    if (!this.voucherData || !this.voucherData.amount) {
      return false;
    }
    
    const enteredAmount = this.distributeurForm.get('amount')?.value;
    if (!enteredAmount) {
      return false;
    }
    
    const voucherAmount = parseFloat(this.voucherData.amount);
    const enteredAmountNum = parseFloat(enteredAmount);
    
    return !isNaN(voucherAmount) && !isNaN(enteredAmountNum) && voucherAmount !== enteredAmountNum;
  }

  /**
   * Récupère le montant du voucher
   */
  getVoucherAmount(): number | null {
    if (!this.voucherData || !this.voucherData.amount) {
      return null;
    }
    const amount = parseFloat(this.voucherData.amount);
    return isNaN(amount) ? null : amount;
  }

  /**
   * Formate un montant pour l'affichage
   */
  formatAmount(amount: any): string {
    if (!amount) return '0';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(num)) return '0';
    return num.toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  ngOnDestroy(): void {
    // Nettoyer les subscriptions
    this.destroy$.next();
    this.destroy$.complete();
  }
  // Méthode pour créer le formulaire
  createContactForm(): UntypedFormGroup {
    const formControls: { [key: string]: any } = {};
    if (this.fields && this.fields.length > 0) {
      this.data.fields = this.fields;
    }
    // if (this.isRemettant && this.pathname.includes('depot')) {
    //   formControls['firstname'] = new FormControl(this.distributeurs['firstname'] || '', [
    //     Validators.required,
    //     Validators.maxLength(50),
    //   ]);
    //   formControls['lastname'] = new FormControl(this.distributeurs['lastname'] || '', [
    //     Validators.required,
    //     Validators.maxLength(50),
    //   ]);
    //   formControls['phone_number'] = new FormControl(this.distributeurs['phone_number'] || '', [
    //     Validators.required,
    //     Validators.maxLength(15),
    //   ]);
    // }

    // Parcourt les champs pour créer les contrôles
    this.data.fields.forEach((field: any) => {
      // Gérer les champs de type array avec FormArray
      if (field.type === 'array' && field.fields) {
        const arrayValue = (this.distributeurs && this.distributeurs[field.field_id] !== undefined
          ? this.distributeurs[field.field_id]
          : []) || [];
        
        // Créer un FormArray avec les éléments existants
        const formArray = this.fb.array([]);
        
        // Si des données existent, créer des FormGroup pour chaque élément
        if (Array.isArray(arrayValue) && arrayValue.length > 0) {
          arrayValue.forEach((item: any) => {
            const groupControls: { [key: string]: any } = {};
            field.fields.forEach((subField: any) => {
              const subValue = item[subField.field_id] !== undefined ? item[subField.field_id] : (subField.default ?? '');
              const subValidators = this.buildValidators(subField);
              groupControls[subField.field_id] = new FormControl(subValue, subValidators);
            });
            formArray.push(this.fb.group(groupControls));
          });
        }
        
        formControls[field.field_id] = formArray;
        return;
      }

      const rawValue =
        (this.distributeurs && this.distributeurs[field.field_id] !== undefined
          ? this.distributeurs[field.field_id]
          : field.default) ?? '';

      // Le datepicker Material attend un Date (avec NativeDateAdapter)
      const value =
        field.type === 'date'
          ? this.coerceToDate(rawValue)
          : rawValue;
      
      // Log pour déboguer en mode édition
      if (this.action === 'edit') {
        console.log(`Champ ${field.field_id}: valeur =`, value, 'rawValue =', rawValue, 'distributeurs[field_id] =', this.distributeurs?.[field.field_id]);
      }
      const validators: any[] = field.required ? [Validators.required] : []; // Ajoute les validateurs si requis
      
      // Ajouter les validateurs personnalisés du champ
      if (field.minLength) {
        validators.push(Validators.minLength(field.minLength));
      }
      if (field.maxLength) {
        validators.push(Validators.maxLength(field.maxLength));
      }
      if (field.pattern) {
        validators.push(Validators.pattern(field.pattern));
      }
      if (field.min !== undefined) {
        validators.push(Validators.min(field.min));
      }
      if (field.max !== undefined) {
        validators.push(Validators.max(field.max));
      }
      
      // Validateur email pour les champs de type email
      if (field.type === 'email') {
        validators.push(Validators.email);
      }
      
      // Validateurs pour les champs de téléphone (type tel ou phone_number)
      if (field.type === 'tel' || field.field_id?.includes('phone')) {
        // Si pas déjà défini, ajouter les validateurs par défaut pour téléphone
        if (!field.minLength && !field.maxLength && !field.pattern) {
          validators.push(Validators.minLength(8));
          validators.push(Validators.maxLength(10));
          validators.push(Validators.pattern('^[0-9]{8,10}$'));
        }
      }
      
      // Ajouter la limite de 200 caractères pour les champs de texte et textarea (par défaut si pas de maxLength spécifié)
      if ((field.type === 'text' || field.type === 'textarea') && !field.maxLength) {
        validators.push(Validators.maxLength(200));
      }
      
      // console.log('value', value);
      formControls[field.field_id] = new FormControl(value, validators);
      if (field.field_id === 'r_code' && field.type === 'select') {
        // Assigne le code du pays de la localisation détectée
        const detectedCountryCode = this.getDetectedCountryCode(); // Méthode pour obtenir le code du pays
        formControls['r_code'] = [detectedCountryCode, field.validators || []];
      }
    });

    return this.fb.group(formControls);
  }

  private coerceToDate(value: any): Date | null {
    if (!value) return null;
    if (value instanceof Date) return value;

    // Supporte: "YYYY-MM-DD" (souvent renvoyé par APIs) ou ISO complet
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return null;

      // YYYY-MM-DD => construire un Date en local (sans timezone shift)
      const m = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) {
        const year = Number(m[1]);
        const monthIndex = Number(m[2]) - 1;
        const day = Number(m[3]);
        const d = new Date(year, monthIndex, day);
        return isNaN(d.getTime()) ? null : d;
      }

      const parsed = new Date(trimmed);
      return isNaN(parsed.getTime()) ? null : parsed;
    }

    // timestamp number
    if (typeof value === 'number') {
      const d = new Date(value);
      return isNaN(d.getTime()) ? null : d;
    }

    return null;
  }

  // Méthode pour obtenir le code du pays de la localisation détectée
  getDetectedCountryCode(): string {
    let countryCode = 'UNKNOWN'; // Valeur par défaut si la géolocalisation échoue
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;

          // Utilisation d'une API externe pour obtenir le code du pays à partir des coordonnées
          fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
          )
            .then((response) => response.json())
            .then((data) => {
              // console.log('le country code', data.countryCode);
              countryCode = data.countryCode || 'UNKNOWN';
            })
            .catch((error) => {
              console.error('Erreur lors de la récupération du code du pays :', error);
            });
        },
        (error) => {
          console.error('Erreur de géolocalisation :', error);
        }
      );
    } else {
      console.error("La géolocalisation n'est pas supportée par ce navigateur.");
    }

    return countryCode;
  }

  onFileChange(event: Event, fieldId: string): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      // Stocker le fichier sélectionné
      this.selectedFiles[fieldId] = file;
      
      // Ajoute le fichier au formulaire
      this.distributeurForm.get(fieldId)?.setValue(file);
      this.distributeurForm.get(fieldId)?.markAsTouched();
      
      // Détecter les changements pour mettre à jour l'affichage
      this.cdr.detectChanges();
    }
  }

  /**
   * Récupère le nom du fichier pour un champ donné
   */
  getFileName(fieldId: string): string | null {
    const file = this.selectedFiles[fieldId];
    if (file instanceof File) {
      return file.name;
    }
    // Vérifier aussi dans le formulaire au cas où
    const formValue = this.distributeurForm.get(fieldId)?.value;
    if (formValue instanceof File) {
      return formValue.name;
    }
    return null;
  }

  /**
   * Vérifie si un fichier est sélectionné pour un champ
   */
  hasFile(fieldId: string): boolean {
    return this.getFileName(fieldId) !== null;
  }

  /**
   * Supprime le fichier sélectionné et réinitialise le champ
   */
  removeFile(fieldId: string, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    delete this.selectedFiles[fieldId];
    this.distributeurForm.get(fieldId)?.setValue(null);
    this.distributeurForm.get(fieldId)?.markAsUntouched();
    this.cdr.detectChanges();
  }

  /**
   * Ouvre le sélecteur de fichier
   */
  triggerFileInput(fieldId: string): void {
    const input = document.querySelector(`input[type="file"][data-field-id="${fieldId}"]`) as HTMLInputElement;
    if (input) {
      input.click();
    }
  }

  /**
   * Formate la taille du fichier de manière lisible
   */
  formatFileSize(bytes: number): string {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Récupère la taille du fichier pour un champ donné
   */
  getFileSize(fieldId: string): number {
    const file = this.selectedFiles[fieldId];
    if (file instanceof File) {
      return file.size;
    }
    const formValue = this.distributeurForm.get(fieldId)?.value;
    if (formValue instanceof File) {
      return formValue.size;
    }
    return 0;
  }

  private addCharacterLimitValidation(fieldName: string, maxLength: number): void {
    const control = this.distributeurForm.get(fieldName);
    if (control) {
      control.setValidators([
        Validators.maxLength(maxLength),
        ...(control.validator ? [control.validator] : []),
      ]);
      control.updateValueAndValidity(); // Met à jour la validation du champ
    } else {
      console.warn(`Field '${fieldName}' not found in the form.`);
    }
  }

  getErrorMessage(control: UntypedFormControl): string {
    if (control.hasError('required')) {
      return 'This field is required';
    } else if (control.hasError('email')) {
      return 'Please enter a valid email';
    }
    return '';
  }

  // Méthode pour récupérer les comptes
  getComptesSource() {
    // Simule une requête pour récupérer les comptes
    this.accounts = [
      { id: 1, name: 'Compte A' },
      { id: 2, name: 'Compte B' },
      { id: 3, name: 'Compte C' },
    ];
  }

  onRemettantChange() {
    this.isRemettant = !this.isRemettant;

    if (!this.isRemettant) {
      // Ajouter les contrôles si ils n'existent pas déjà
      if (!this.distributeurForm.get('lastname')) {
        this.distributeurForm.addControl('lastname', new FormControl('', [Validators.required, Validators.maxLength(200)]));
      }
      if (!this.distributeurForm.get('firstname')) {
        this.distributeurForm.addControl('firstname', new FormControl('', [Validators.required, Validators.maxLength(200)]));
      }
      if (!this.distributeurForm.get('phone_number')) {
        this.distributeurForm.addControl(
          'phone_number',
          new FormControl('', [
            Validators.required,
            Validators.minLength(8),
            Validators.maxLength(10),
            Validators.pattern('^[0-9]{8,10}$')
          ])
        );
      }
    } else {
      // Optionnel: supprimer les contrôles si le remettant est sélectionné
      this.distributeurForm.removeControl('lastname');
      this.distributeurForm.removeControl('firstname');
      this.distributeurForm.removeControl('phone_number');
    }
    // Ajouter votre logique ici
  }

  // Méthode pour soumettre le formulaire
  async onSubmit() {
    // console.log('is loading', this.isLoading);

    const formData = this.distributeurForm.value;
    
    // Validation du voucher : si un voucherCode est fourni, vérifier qu'il est valide
    const voucherCodeControl = this.distributeurForm.get('voucherCode');
    if (voucherCodeControl && voucherCodeControl.value && voucherCodeControl.value.trim().length > 0) {
      if (!this.isVoucherValid || !this.voucherData) {
        // Voucher invalide, empêcher la soumission
        voucherCodeControl.setErrors({ invalidVoucher: true });
        voucherCodeControl.markAsTouched();
        this.cdr.detectChanges();
        console.error('Voucher invalide ou expiré. Veuillez vérifier le code du voucher.');
        return; // Ne pas continuer la soumission
      }
    }

    // Validation du montant : si un voucher existe, vérifier que le montant correspond
    if (this.voucherData && this.voucherData.amount) {
      const amountControl = this.distributeurForm.get('amount');
      if (amountControl && amountControl.value) {
        const voucherAmount = parseFloat(this.voucherData.amount);
        const enteredAmount = parseFloat(amountControl.value);
        
        if (!isNaN(voucherAmount) && !isNaN(enteredAmount) && voucherAmount !== enteredAmount) {
          // Montant ne correspond pas, empêcher la soumission
          amountControl.setErrors({ amountMismatch: true });
          amountControl.markAsTouched();
          this.cdr.detectChanges();
          console.error('Le montant saisi ne correspond pas au montant du voucher.');
          return; // Ne pas continuer la soumission
        }
      }
    }

    this.step++;
    this.nextStep();

    this.isLoadingOrStep2fun();

    if (this.distributeurForm.valid) {
      this.isLoading = true; // Met l'état de chargement à true
      // console.log('Formulaire soumis:', formData);
      // this.formSubmit.emit(formData);
      // Appelle la fonction parent pour transmettre les données

      await this.next.emit(formData);
      await this.triggerParentFunction(formData);

      setTimeout(() => {
        this.isLoading = false; // Met l'état de chargement à false après un délai
      }, 6000); // Délai de 1 seconde pour simuler le chargement
      // Ferme la boîte de dialogue
      // this.dialogRef.close(formData);
    } else {
      // Annuler l'incrémentation du step si le formulaire est invalide
      this.step--;
      // console.error('Le formulaire est invalide');
    }
  }

  nextStep() {
    if (!this.isRemettant) {
      this.remettantInfos.firstname = this.distributeurForm.value.firstname;
      this.remettantInfos.lastname = this.distributeurForm.value.lastname;
      this.remettantInfos.phone_number = this.distributeurForm.value.phone_number;
    }
    if(this.isRemettant) this.distributeurForm.value.remettant = this.remettantInfos;
     if(this.data?.onNextCall)this.data?.onNextCall(this.distributeurForm.value);
  }
  previousStep() {
    this.step--;
  }

  onNoClick(): void {
    // Réinitialiser le formulaire avant de fermer
    this.resetForm();
    this.dialogRef.close(); // Close dialog without any action
  }

  cancel(): void {
    // Réinitialiser le formulaire avant de fermer
    this.resetForm();
    this.dialogRef.close(); // Close dialog without any action
  }

  /**
   * Réinitialise le formulaire et les steppers
   */
  resetForm(): void {
    // Réinitialiser le step
    this.step = 0;
    
    // Réinitialiser le formulaire
    if (this.distributeurForm) {
      this.distributeurForm.reset();
      // Réinitialiser l'état de validation
      Object.keys(this.distributeurForm.controls).forEach(key => {
        const control = this.distributeurForm.get(key);
        if (control) {
          control.markAsUntouched();
          control.markAsPristine();
          control.setErrors(null);
        }
      });
    }
    
    // Réinitialiser les autres variables
    this.fileToUpload = {};
    this.selectedFiles = {};
    this.isRemettant = false;
    this.voucherData = null;
    this.isVoucherValid = false;
    this.remettantInfos = {
      firstname: '',
      lastname: '',
      phone_number: '',
    };
    this.isValid = false;
    this.isLoading = false;
    
    // Détecter les changements
    this.cdr.detectChanges();
  }
  get firstname() {
    return this.distributeurForm.get('firstname');
  }
  get lastname() {
    return this.distributeurForm.get('lastname');
  }
  get phone_number() {
    return this.distributeurForm.get('phone_number');
  }
}
