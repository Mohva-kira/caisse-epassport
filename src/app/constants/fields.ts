import { currentUser } from "./state";

export const apiurl = 'http://172.10.10.2:5000/';
export const api_backoffice_url = 'http://172.10.10.2:5000/';
export const isAdmin = (currentUser()?.role?.name === 'ADMIN') ? true : false;
export const isMarchand = (currentUser()?.role?.name === 'MARCHAND') ? true : false;
export const isClient = (currentUser()?.role?.name === 'CLIENT') ? true : false;
export const isSousMarchand = (currentUser()?.role?.name === 'SOUS_MARCHAND') ? true : false;


export const depotFields = [
  {
    field_id: 'alias',
    field_name: 'Alias du compte',
    required: true,
    type: 'text',
    placeholder: 'Alias client',
    icon: 'heroUser',
    default: '',
    maxLength: 200,
  },
];


export const menusFields = [
  {
    field_id: 'label',
    field_name: 'Nom du menu',
    required: true,
    type: 'text',
    placeholder: 'Nom du menu',
  },
  {
    field_id: 'icon',
    field_name: 'Icone du menu',
    required: true,
    type: 'text',
    placeholder: 'Icone du menu',
  },
  {
    field_id: 'route',
    field_name: 'Route du menu',
    required: true,
    type: 'text',
    placeholder: 'Route du menu',
  },
  {
    field_id: 'children',
    field_name: 'Sous menu',
    required: false,
    type: 'array',
    placeholder: 'Sous menu',
    fields: [
      {
        field_id: 'label',
        field_name: 'Nom du sous menu',
        required: true,
        type: 'text',
        placeholder: 'Nom du sous menu',
      },
      {
        field_id: 'icon',
        field_name: 'Icone du sous menu',
        required: true,
        type: 'text',
        placeholder: 'Icone du sous menu',
      },
      {
        field_id: 'route',
        field_name: 'Route du sous menu',
        required: true,
        type: 'text',
        placeholder: 'Route du sous menu',
      },
    ],
  },
];

export const paramAgentFields = [
  {
    field_id: 'agent_id',
    field_name: 'Agent',
    required: true,
    type: 'select',
    placeholder: 'Agent',
    options: [],
  },
  {
    field_id: 'type_voucher_id',
    field_name: 'Type de voucher',
    required: true,
    type: 'select',
    placeholder: 'Type de voucher',
    options: [],
  },
  {
    field_id: 'type_passport_id',
    field_name: 'Type de passeport',
    required: true,
    type: 'select',
    placeholder: 'Type de passeport',
    options: [],
  },
  {
    field_id: 'price',
    field_name: 'Prix',
    required: true,
    type: 'number',
    placeholder: 'Prix',
    icon: 'heroBanknotes',
    default: 0,
    min: 0,
  },
];

export const typeVoucherFields = [
  {
    field_id: 'name',
    field_name: 'Nom du type de voucher',
    required: true,
    type: 'text',
    placeholder: 'Nom du type de voucher',
  },
  {
    field_id: 'description',
    field_name: 'Description',
    required: true,
    type: 'text',
    placeholder: 'Description',
  },
];

export const typePassportFields = [
  {
    field_id: 'name',
    field_name: 'Nom du type de passeport',
    required: true,
    type: 'text',
    placeholder: 'Nom du type de passeport',
    icon: 'heroUser',
    default: '',
  },
  {
    field_id: 'description',
    field_name: 'Description',
    required: true,
    type: 'text',
    placeholder: 'Description',
  },
];

export const currencyFields = [
  {
    field_id: 'code',
    field_name: 'Code de la devise',
    required: true,
    type: 'text',
    placeholder: 'Code de la devise',
  },
  {
    field_id: 'name',
    field_name: 'Nom de la devise',
    required: true,
    type: 'text',
    placeholder: 'Nom de la devise',
  },
  {
    field_id: 'symbol',
    field_name: 'Symbole de la devise',
    required: true,
    type: 'text',
    placeholder: 'Symbole de la devise',
  }
];

export const monReseauFields = [
  {
    field_id: 'firstname',
    field_name: 'Prénom',
    required: true,
    type: 'text',
    placeholder: 'Prénom',
  },
  {
    field_id: 'lastname',
    field_name: 'Nom',
    required: true,
    type: 'text',
    placeholder: 'Nom',
  },
  {
    field_id: 'phone_number',
    field_name: 'Numéro de téléphone',
    required: true,
    type: 'text',
    placeholder: 'Numéro de téléphone',
  },
  {
    field_id: 'email',
    field_name: 'Email',
    required: true,
    type: 'email',
    placeholder: 'Email',
  },
  {
    field_id: 'address',
    field_name: 'Adresse',
    required: true,
    type: 'text',
    placeholder: 'Adresse',
  },
 
];
export const retraitFields = [
  {
    field_id: 'voucherCode',
    field_name: 'Code du voucher',
    required: true,
    type: 'text',
    placeholder: 'Code du voucher',
    icon: 'heroQrcode',
    default: '',
    maxLength: 200,
  },
  {
    field_id: 'amount',
    field_name: 'Montant',
    required: true,
    type: 'number',
    placeholder: 'Montant',
    icon: 'heroBanknotes',
    default: '',
    min: 1,
  },
];

export const epassportFields = [
  {
    field_id: 'type_voucher',
    field_name: 'Type de voucher',
    required: true,
    type: 'select',
    options: [
      { value: 'N', label: 'Normal' },
      { value: 'U', label: 'Premium' },
    ],
    placeholder: 'type de voucher',
    icon: 'heroIdentification',
    default: '',
  },
  {
    field_id: 'type_passport',
    field_name: 'Type de passeport',
    required: true,
    type: 'select',
    options: [
      { value: 'R', label: 'Normal' },
      { value: 'D', label: 'Diplomatique' },
      { value: 'S', label: 'Services' },
    ],
    placeholder: 'Passeport',
    icon: 'heroIdentification',
    default: '',
  },
  {
    field_id: 'requerent_firstname',
    field_name: 'Prenom',
    required: true,
    type: 'text',
    placeholder: 'Prenom',
    icon: 'heroIdentification',
    default: '',
  },
  {
    field_id: 'requerent_lastname',
    field_name: 'Nom',
    required: true,
    type: 'text',
    placeholder: 'Nom',
    icon: 'heroIdentification',
    default: '',
  },
  {
    field_id: 'requerent_phone',
    field_name: 'Numéro de téléphone',
    required: true,
    type: 'text',
    placeholder: 'Numéro de téléphone',
    icon: 'heroIdentification',
    default: '',
    minLength: 8,
    maxLength: 10,
    pattern: '^[0-9]{8,10}$',
  },
];

export const epassportFields2 = [
  {
    field_id: 'is_for_beneficiaire',
    field_name: 'Pour un beneficiaire',
    required: false,
    type: 'select',
    options: [
      { value: true, label: 'Oui' },
      { value: false, label: 'Non' },
    ],
    placeholder: 'Pour un beneficiaire ?',
    icon: 'heroBanknotes',
    default: '',
  },
];

export const epassportFields3 = [

  {
    field_id: 'beneficiary_firstname',
    field_name: 'Prenom Beneficiaire',
    required: true,
    type: 'text',
    placeholder: 'Prenom',
    icon: 'heroIdentification',
    default: '',
  },
  {
    field_id: 'beneficiary_lastname',
    field_name: 'Nom Beneficiaire',
    required: true,
    type: 'text',
    placeholder: 'Nom',
    icon: 'heroIdentification',
    default: '',
  },
  {
    field_id: 'beneficiary_phone',
    field_name: 'Numéro de téléphone Beneficiaire',
    required: true,
    type: 'text',
    placeholder: 'Numéro de téléphone',
    icon: 'heroIdentification',
    default: '',
    minLength: 8,
    maxLength: 10,
    pattern: '^[0-9]{8,10}$',
  },
];

export const depotFields2 = [
  {
    field_id: 'amount',
    field_name: 'Montant',
    required: true,
    type: 'number',
    placeholder: 'Montant',
    icon: 'heroBanknotes',
    default: '',
    min: 1,
  },
];

export const facturesField = [
  {
    field_id: 'counter_number',
    field_name: 'Numéro de compteur',
    required: true,
    type: 'text',
    placeholder: 'Numéro de compteur',
    icon: 'heroIdentification',
    default: '',
    maxLength: 200,
  },
  {
    field_id: 'amount',
    field_name: 'Montant',
    required: true,
    type: 'number',
    placeholder: 'Montant',
    icon: 'heroBanknotes',
    default: '',
    min: 1,
  },
];

export const carteFields = [
  {
    field_id: 'card_number',
    field_name: 'Numéro de la carte',
    required: true,
    type: 'text',
    placeholder: 'Numéro de la carte',
    icon: 'heroCreditCard',
    default: '',
    maxLength: 200,
  },
  {
    field_id: 'amount',
    field_name: 'Montant',
    required: true,
    type: 'number',
    placeholder: 'Montant',
    icon: 'heroBanknotes',
    default: '',
    min: 1,
  },
];

// // genere les champs formulaire pour les attributs suivant :
// "firstname": "string",
//     "lastname": "string",
//     "phone_number": "string",
//     "email": "string",
//     "address": "string"

export const zoneFields = [
  {
    field_id: 'name',
    field_name: 'Nom de la zone',
    required: true,
    type: 'text',
    placeholder: 'Nom de la zone',
  },
];

export const paysFields = [
  {
    field_id: 'name',
    field_name: 'Nom du pays',
    required: true,
    type: 'text',
    placeholder: 'Nom du pays',
  },
  {
    field_id: 'code',
    field_name: 'Code du pays',
    required: false,
    type: 'text',
    placeholder: 'Code ISO du pays (ex: MLI, SEN)',
  },
  {
    field_id: 'currency_id',
    field_name: 'Devise du pays',
    required: true,
    type: 'select',
    placeholder: 'Devise du pays',
    options: [], // Sera rempli dynamiquement
  },
];

export const villeFields = [
  {
    field_id: 'name',
    field_name: 'Nom de la ville',
    required: true,
    type: 'text',
    placeholder: 'Nom de la ville',
  },
  {
    field_id: 'country_id',
    field_name: 'Pays',
    required: true,
    type: 'select',
    placeholder: 'Sélectionner un pays',
    options: [], // Sera rempli dynamiquement
  },
];

export const communeFields = [
  {
    field_id: 'name',
    field_name: 'Nom de la commune',
    required: true,
    type: 'text',
    placeholder: 'Nom de la commune',
  },
  {
    field_id: 'town_id',
    field_name: 'Ville',
    required: true,
    type: 'select',
    placeholder: 'Sélectionner une ville',
    options: [], // Sera rempli dynamiquement
  },
];

export const quartierFields = [
  {
    field_id: 'name',
    field_name: 'Nom du quartier',
    required: true,
    type: 'text',
    placeholder: 'Nom du quartier',
  },
  {
    field_id: 'commune_id',
    field_name: 'Commune',
    required: true,
    type: 'select',
    placeholder: 'Sélectionner une commune',
    options: [], // Sera rempli dynamiquement
  },
];

export const userFields = [

  {
    field_id: 'phone_number',
    field_name: 'Numéro de téléphone',
    required: true,
    type: 'text',
    placeholder: 'Numéro de téléphone',
    icon: 'heroPhone',
    default: '',
    minLength: 8,
    maxLength: 10,
    pattern: '^[0-9]{8,10}$',
  },
  {
    field_id: 'email',
    field_name: 'Email',
    required: false,
    type: 'email',
    placeholder: 'Email',
    icon: 'heroMail',
    default: '',
  },
  {
    field_id: 'role_id',
    field_name: 'Role',
    required: false,
    type: 'select',
    placeholder: 'Role',
    icon: 'heroHome',
    default: '',
    options: [
      { value: 1, label: 'Marchand' },
      { value: 2, label: 'Client' },
      { value: 3, label: 'Sous marchand' },
      { value: 4, label: 'Administrateur' },
    ],
  },
  {
    field_id: 'password',
    field_name: 'Mot de passe',
    required: false,
    type: 'password',
    placeholder: 'Mot de passe',
    icon: 'heroLockClosed',
    default: '',
  },
  
];

export const servicesFields = [
  {
    field_id: 'name',
    field_name: 'Nom du service',
    required: true,
    type: 'text',
    placeholder: 'Nom du service',
    icon: 'heroSquares2x2',
    default: '',
  },
  {
    field_id: 'description',
    field_name: 'Description du service',
    required: false,
    type: 'textarea',
    placeholder: 'Description du service',
    icon: 'heroDocumentText',
    default: '',
  },
  {
    field_id: 'main',
    field_name: 'Principal',
    required: false,
    type: 'select',
    options: [
      { value: true, label: 'Oui' },
      { value: false, label: 'Non' },
    ],
    placeholder: 'Principal',
    icon: 'heroCheckCircle',
    default: false,
  }, 
  {
    field_id: 'is_transact',
    field_name: 'Transactionnel',
    required: false,
    type: 'select',
    options: [
      { value: true, label: 'Oui' },
      { value: false, label: 'Non' },
    ],
  },
  {
    field_id: 'icon_img',
    field_name: 'Icon image',
    required: false,
    type: 'file',
   
  },
  {
    field_id: 'icon',
    field_name: 'Nom de l\'icon',
    required: false,
    type: 'file',
   
  },
  {
    field_id: 'icongroup',
    field_name: 'Nom de l\'icon groupe',
    type: 'text',
    required: false,
    placeholder: 'Nom de l\'icon groupe',
    icon: 'heroHashtag',
    default: '',
   
  },
  {
    field_id: 'color',
    field_name: 'Couleur de l\'icon',
    required: false,
    type: 'text',
    placeholder: 'Couleur de l\'icon',
    icon: 'heroHashtag',
    default: '',
  },
  {
    field_id: 'url',
    field_name: 'Route du service',
    required: false,
    type: 'text',
    placeholder: 'Route du service',
    icon: 'heroLink',
    default: '',
  },
];
export const remettantFields = [
  {
    field_id: 'lastname',
    field_name: 'Nom du remettant',
    required: false,
    type: 'text',
    placeholder: '',
    icon: 'heroUser',
    default: false,
  },
  {
    field_id: 'firstname',
    field_name: 'Prenom du remettant',
    required: false,
    type: 'text',
    placeholder: 'Prenom du remettant',
    icon: 'heroLockClosed',
    default: '',
  },

  {
    field_id: 'phone_number',
    field_name: 'Téléphone du remettant',
    required: false,
    type: 'text',
    placeholder: 'Téléphone du remettant',
    icon: 'heroPhone',
    default: '',
    minLength: 8,
    maxLength: 10,
    pattern: '^[0-9]{8,10}$',
  },
  {
    field_id: 'code',
    field_name: 'Code pays',
    required: false,
    type: 'text',
    placeholder: 'Code pays',
    icon: 'heroGlobeAlt',
    default: '',
  },
];

export const achatCreditFields = [
  {
    field_id: 'phone_number',
    field_name: 'Numéro de téléphone',
    required: true,
    type: 'text',
    placeholder: 'Numéro de téléphone',
    icon: 'heroPhone',
    default: '',
    minLength: 8,
    maxLength: 10,
    pattern: '^[0-9]{8,10}$',
  },
  {
    field_id: 'amount',
    field_name: 'Montant',
    required: true,
    type: 'number',
    placeholder: 'Montant',
    icon: 'heroBanknotes',
    default: '',
    min: 0,
  },
];

// Informations système
export const accountSystemFields = [
  {
    field_id: 'type_account_id',
    field_name: 'Type de compte',
    required: true,
    type: 'select',
    placeholder: 'Sélectionner le type de compte',
    icon: 'heroSquaresPlusSolid',
    default: '',
    options: [
      { value: 1, label: 'Compte courant' },
      { value: 2, label: 'Compte épargne' },
      { value: 3, label: 'Compte professionnel' },
    ],
  },
  {
    field_id: 'code_agence',
    field_name: 'Code agence',
    required: true,
    type: 'text',
    placeholder: "Code de l'agence",
    icon: 'heroBuildingOffice2',
    default: '',
  },
  {
    field_id: 'agent_id',
    field_name: 'Agent ID',
    required: true,
    type: 'number',
    placeholder: "ID de l'agent",
    icon: 'heroUserCircle',
    default: '',
  },
];

// Informations personnelles
export const accountPersonalFields = [
  {
    field_id: 'prenom',
    field_name: 'Prénom',
    required: true,
    type: 'text',
    placeholder: 'Prénom du client',
    icon: 'heroUser',
    default: '',
  },
  {
    field_id: 'nom',
    field_name: 'Nom',
    required: true,
    type: 'text',
    placeholder: 'Nom du client',
    icon: 'heroUser',
    default: '',
  },
  {
    field_id: 'email',
    field_name: 'Email',
    required: true,
    type: 'email',
    placeholder: 'Adresse email',
    icon: 'heroEnvelope',
    default: '',
  },
  {
    field_id: 'telephone',
    field_name: 'Téléphone',
    required: true,
    type: 'tel',
    placeholder: 'Numéro de téléphone',
    icon: 'heroPhone',
    default: '',
    minLength: 8,
    maxLength: 10,
    pattern: '^[0-9]{8,10}$',
  },
  {
    field_id: 'situation_matrimoniale',
    field_name: 'Situation matrimoniale',
    required: false,
    type: 'select',
    placeholder: 'Situation matrimoniale',
    icon: 'heroHeart',
    default: '',
    options: [
      { value: 'celibataire', label: 'Célibataire' },
      { value: 'marie', label: 'Marié(e)' },
      { value: 'divorce', label: 'Divorcé(e)' },
      { value: 'veuf', label: 'Veuf/Veuve' },
    ],
  },
  {
    field_id: 'nombre_enfant',
    field_name: "Nombre d'enfants",
    required: false,
    type: 'number',
    placeholder: "Nombre d'enfants",
    icon: 'heroUsers',
    default: 0,
    min: 0,
  },
  {
    field_id: 'nom_pere',
    field_name: 'Nom du père',
    required: false,
    type: 'text',
    placeholder: 'Nom du père',
    icon: 'heroUserGroup',
    default: '',
  },
  {
    field_id: 'prenom_pere',
    field_name: 'Prénom du père',
    required: false,
    type: 'text',
    placeholder: 'Prénom du père',
    icon: 'heroUserGroup',
    default: '',
  },
];

// Informations de localisation
export const accountLocationFields = [
  {
    field_id: 'pays_residence_code',
    field_name: 'Pays de résidence',
    required: true,
    type: 'select',
    placeholder: 'Sélectionner le pays',
    icon: 'heroGlobeAmericas',
    default: '',
    options: [
      { value: 1, label: "Côte d'Ivoire" },
      { value: 2, label: 'Mali' },
      { value: 3, label: 'Burkina Faso' },
      { value: 4, label: 'Ghana' },
    ],
  },
  {
    field_id: 'nationalite_code',
    field_name: 'Nationalité',
    required: true,
    type: 'select',
    placeholder: 'Sélectionner la nationalité',
    icon: 'heroFlag',
    default: '',
    options: [
      { value: 'CI', label: 'Ivoirienne' },
      { value: 'ML', label: 'Malienne' },
      { value: 'BF', label: 'Burkinabè' },
      { value: 'GH', label: 'Ghanéenne' },
    ],
  },
  {
    field_id: 'adresse_geographique',
    field_name: 'Adresse géographique',
    required: true,
    type: 'textarea',
    placeholder: 'Adresse géographique complète',
    icon: 'heroMapPin',
    default: '',
  },
  {
    field_id: 'adresse_postale',
    field_name: 'Adresse postale',
    required: false,
    type: 'text',
    placeholder: 'Boîte postale',
    icon: 'heroEnvelopeOpen',
    default: '',
  },
];

// Informations d'identification
export const accountIdentificationFields = [
  {
    field_id: 'type_piece_id',
    field_name: "Type de pièce d'identité",
    required: true,
    type: 'select',
    placeholder: 'Type de pièce',
    icon: 'heroIdentification',
    default: '',
    options: [
      { value: 1, label: "Carte Nationale d'Identité" },
      { value: 2, label: 'Passeport' },
      { value: 3, label: 'Permis de conduire' },
      { value: 4, label: 'Carte consulaire' },
    ],
  },
  {
    field_id: 'numero_piece',
    field_name: 'Numéro de pièce',
    required: true,
    type: 'text',
    placeholder: "Numéro de la pièce d'identité",
    icon: 'heroHashtag',
    default: '',
  },
  {
    field_id: 'date_delivrance',
    field_name: 'Date de délivrance',
    required: true,
    type: 'date',
    placeholder: 'Date de délivrance',
    icon: 'heroCalendarDays',
    default: '',
  },
  {
    field_id: 'date_expiration',
    field_name: "Date d'expiration",
    required: true,
    type: 'date',
    placeholder: "Date d'expiration",
    icon: 'heroCalendarDays',
    default: '',
  },
];

// Informations professionnelles
export const accountProfessionalFields = [
  {
    field_id: 'profession',
    field_name: 'Profession',
    required: true,
    type: 'text',
    placeholder: 'Profession du client',
    icon: 'heroBriefcase',
    default: '',
  },
  {
    field_id: 'nature_contrat',
    field_name: 'Nature du contrat',
    required: false,
    type: 'select',
    placeholder: 'Type de contrat',
    icon: 'heroDocumentText',
    default: '',
    options: [
      { value: 'cdi', label: 'CDI' },
      { value: 'cdd', label: 'CDD' },
      { value: 'freelance', label: 'Freelance' },
      { value: 'fonctionnaire', label: 'Fonctionnaire' },
      { value: 'independant', label: 'Indépendant' },
    ],
  },
  {
    field_id: 'tranche_revenu',
    field_name: 'Tranche de revenu',
    required: false,
    type: 'select',
    placeholder: 'Tranche de revenu mensuel',
    icon: 'heroBanknotes',
    default: '',
    options: [
      { value: '0-100000', label: '0 - 100 000 FCFA' },
      { value: '100000-300000', label: '100 000 - 300 000 FCFA' },
      { value: '300000-500000', label: '300 000 - 500 000 FCFA' },
      { value: '500000-1000000', label: '500 000 - 1 000 000 FCFA' },
      { value: '1000000+', label: 'Plus de 1 000 000 FCFA' },
    ],
  },
  {
    field_id: 'autre_source_revenu',
    field_name: 'Autres sources de revenus',
    required: false,
    type: 'textarea',
    placeholder: 'Autres sources de revenus',
    icon: 'heroCircleStack',
    default: '',
  },
  {
    field_id: 'raison_sociale',
    field_name: 'Raison sociale',
    required: false,
    type: 'text',
    placeholder: "Raison sociale de l'entreprise",
    icon: 'heroBuildingOffice',
    default: '',
  },
  {
    field_id: 'immatriculation',
    field_name: "Numéro d'immatriculation",
    required: false,
    type: 'text',
    placeholder: "Numéro d'immatriculation",
    icon: 'heroHashtag',
    default: '',
  },
  {
    field_id: 'sigle',
    field_name: 'Sigle',
    required: false,
    type: 'text',
    placeholder: "Sigle de l'entreprise",
    icon: 'heroTag',
    default: '',
  },
  {
    field_id: 'adresse_geo_pro',
    field_name: 'Adresse géographique professionnelle',
    required: false,
    type: 'textarea',
    placeholder: 'Adresse du lieu de travail',
    icon: 'heroMapPin',
    default: '',
  },
  {
    field_id: 'adresse_postale_pro',
    field_name: 'Adresse postale professionnelle',
    required: false,
    type: 'text',
    placeholder: 'Boîte postale professionnelle',
    icon: 'heroEnvelopeOpen',
    default: '',
  },
  {
    field_id: 'secteur_activite_pro',
    field_name: "Secteur d'activité",
    required: false,
    type: 'select',
    placeholder: "Secteur d'activité",
    icon: 'heroWrenchScrewdriver',
    default: '',
    options: [
      { value: 'agriculture', label: 'Agriculture' },
      { value: 'commerce', label: 'Commerce' },
      { value: 'industrie', label: 'Industrie' },
      { value: 'services', label: 'Services' },
      { value: 'education', label: 'Éducation' },
      { value: 'sante', label: 'Santé' },
      { value: 'transport', label: 'Transport' },
      { value: 'telecoms', label: 'Télécommunications' },
      { value: 'finance', label: 'Finance/Banque' },
    ],
  },
  {
    field_id: 'telephone_pro',
    field_name: 'Téléphone professionnel',
    required: false,
    type: 'tel',
    placeholder: 'Numéro de téléphone professionnel',
    icon: 'heroPhone',
    default: '',
    minLength: 8,
    maxLength: 10,
    pattern: '^[0-9]{8,10}$',
  },
  {
    field_id: 'email_pro',
    field_name: 'Email professionnel',
    required: false,
    type: 'email',
    placeholder: 'Adresse email professionnelle',
    icon: 'heroEnvelope',
    default: '',
  },
  {
    field_id: 'autres_info_pro',
    field_name: 'Autres informations professionnelles',
    required: false,
    type: 'textarea',
    placeholder: 'Informations complémentaires',
    icon: 'heroInformationCircle',
    default: '',
  },
];

// Informations bancaires
export const accountBankingFields = [
  {
    field_id: 'compte_autre_banque',
    field_name: 'Compte dans une autre banque',
    required: false,
    type: 'select',
    placeholder: 'Possède un compte ailleurs ?',
    icon: 'heroUniversitysolid',
    default: '',
    options: [
      { value: 'oui', label: 'Oui' },
      { value: 'non', label: 'Non' },
    ],
  },
  {
    field_id: 'compte_mybank',
    field_name: 'Numéro de compte MyBank',
    required: false,
    type: 'text',
    placeholder: 'Numéro de compte',
    icon: 'heroCreditCard',
    default: '',
  },
  {
    field_id: 'credit_autre_banque',
    field_name: 'Crédit dans une autre banque',
    required: false,
    type: 'select',
    placeholder: 'Crédit en cours ailleurs ?',
    icon: 'heroReceiptPercent',
    default: '',
    options: [
      { value: 'oui', label: 'Oui' },
      { value: 'non', label: 'Non' },
    ],
  },
];

// Export des groupes de champs
export const compteFieldGroups = {
  system: {
    title: 'Informations système',
    description: "Configuration du compte et de l'agence",
    icon: 'heroSettings',
    fields: accountSystemFields,
  },
  personal: {
    title: 'Informations personnelles',
    description: 'Données personnelles du client',
    icon: 'heroUser',
    fields: accountPersonalFields,
  },
  location: {
    title: 'Localisation',
    description: 'Adresses et localisation du client',
    icon: 'heroMapPin',
    fields: accountLocationFields,
  },
  identification: {
    title: "Pièces d'identité",
    description: "Documents d'identification",
    icon: 'heroIdentification',
    fields: accountIdentificationFields,
  },
  professional: {
    title: 'Informations professionnelles',
    description: 'Activité professionnelle et revenus',
    icon: 'heroBriefcase',
    fields: accountProfessionalFields,
  },
  banking: {
    title: 'Informations bancaires',
    description: 'Relations bancaires existantes',
    icon: 'heroUniversitysolid',
    fields: accountBankingFields,
  },
};

// Export des champs essentiels pour les formulaires rapides
export const essentialCompteFields = [
  ...accountSystemFields.slice(0, 2), // type_account_id, code_agence
  ...accountPersonalFields.slice(0, 4), // prenom, nom, email, telephone
  ...accountIdentificationFields.slice(0, 2), // type_piece_id, numero_piece
  ...accountProfessionalFields.slice(0, 1), // profession
  ...accountLocationFields,
];

// Export de tous les champs pour les formulaires complets
export const allCompteFields = [
  ...accountSystemFields,
  ...accountPersonalFields,
  ...accountLocationFields,
  ...accountIdentificationFields,
  ...accountProfessionalFields,
  ...accountBankingFields,
];

export const updatePasswordFields = [
  {
    field_id: 'username',
    field_name: "Nom d'utilisateur",
    required: true,
    type: 'text',
    placeholder: "Entrez le nom d'utilisateur",
    icon: 'heroUser',
    default: '',
  },
  {
    field_id: 'old_password',
    field_name: 'Nouveau mot de passe',
    required: true,
    type: 'password',
    placeholder: 'Entrez votre nouveau mot de passe',
    icon: 'heroLockClosed',
    default: '',
  },
  {
    field_id: 'new_password',
    field_name: 'Confirmer le nouveau mot de passe',
    required: true,
    type: 'password',
    placeholder: 'Confirmez votre nouveau mot de passe',
    icon: 'heroLockClosed',
    default: '',
  },
];


export const accountFilesListFields = [
  {
    field_id: 'file_name',
    field_name: 'Nom du fichier',
    required: true,
    type: 'file',
    placeholder: 'Nom du fichier',
    icon: 'heroDocumentText',
    default: '',
  },
];


export const agentFields = [  
  {
    field_id: 'firstname',
    field_name: 'Prénom de l\'agent',
    required: true,
    type: 'text',
    placeholder: 'Prénom de l\'agent',
    icon: 'heroUser',
    default: '',
  },
  {
    field_id: 'lastname',
    field_name: 'Nom de l\'agent',
    required: true,
    type: 'text',
    placeholder: 'Nom de l\'agent',
    icon: 'heroUser',
    default: '',
  },
  {
    field_id: 'phone',
    field_name: 'Numéro de téléphone de l\'agent',
    required: true,
    type: 'text',
    placeholder: 'Numéro de téléphone de l\'agent',
    icon: 'heroPhone',
    default: '',
    minLength: 8,
    maxLength: 10,
    pattern: '^[0-9]{8,10}$',
  },
  {
    field_id: 'email',
    field_name: 'Email de l\'agent',
    required: true,
    type: 'email',
    placeholder: 'Email de l\'agent',
    icon: 'heroMail',
    default: '',
  },
 
  {
    field_id: 'agence_id',
    field_name: 'Agence de l\'agent',
    required: true,
    type: 'select',
    placeholder: 'Agence de l\'agent',
    options: [],
  },
];


export const agenceFields = [
  {
    field_id: 'name',
    field_name: 'Nom de l\'agence',
    required: true,
    type: 'text',
    placeholder: 'Nom de l\'agence',
  },
  {
    field_id: 'address',
    field_name: 'Adresse de l\'agence',
    required: true,
    type: 'text',
    placeholder: 'Adresse de l\'agence',
  },
  {
    field_id: 'country_id',
    field_name: 'Pays de l\'agence',
    required: true,
    type: 'select',
    placeholder: 'Pays de l\'agence',
    options: [],
  },

  {
    field_id: 'phone',
    field_name: 'Téléphone de l\'agence',
    required: true,
    type: 'text',
    placeholder: 'Téléphone de l\'agence',
  },
  {
    field_id: 'email',
    field_name: 'Email de l\'agence',
    required: true,
    type: 'email',
    placeholder: 'Email de l\'agence',
  },
 

];

export const accountFields = [
  {
    field_id: 'account_number',
    field_name: 'Numéro de compte',
    required: true,
    type: 'text',
    placeholder: 'Numéro de compte',
    icon: 'heroCreditCard',
    default: '',
  },
  {
    field_id: 'alias',
    field_name: 'Alias du compte',
    required: true,
    type: 'text',
    placeholder: 'Alias du compte',
    icon: 'heroBanknotes',
    default: '',
  },
  {
    field_id: 'account_type',
    field_name: 'Type de compte',
    required: true,
    type: 'select',
    placeholder: 'Type de compte',
    icon: 'heroCreditCard',
    default: '',
    options: [
      { value: 'CURRENT', label: 'Compte courant' },
      { value: 'SAVINGS', label: 'Compte épargne' },
    ],
  },
  {
    field_id: 'currency',
    field_name: 'Devise du compte',
    required: true,
    type: 'select',
    placeholder: 'Devise du compte',
    icon: 'heroCurrencyDollar',
    default: '',
    options: [
      { value: 'XOF', label: 'XOF' },
      { value: 'USD', label: 'USD' },
      { value: 'EUR', label: 'EUR' },
    ],
  },
  {
    field_id: 'status',
    field_name: 'Statut du compte',
    required: true,
    type: 'select',
    placeholder: 'Statut du compte',
    icon: 'heroCheckCircle',
    default: '',
    options: [
      { value: 'ACTIVE', label: 'Actif' },
      { value: 'INACTIVE', label: 'Inactif' },
    ],
  },
  {
    field_id: 'opening_date',
    field_name: 'Date d\'ouverture du compte',
    required: true,
    type: 'date',
    placeholder: 'Date d\'ouverture du compte',
    icon: 'heroCalendar',
    default: '',
  },
 
];


export const facturierFields = [
  {
    field_id: 'name',
    field_name: 'Nom du facturier',
    required: true,
    type: 'text',
    placeholder: 'Nom du facturier',
    icon: 'heroUser',
    default: '',
  },
  {
    field_id: 'phone',
    field_name: 'Téléphone du facturier',
    required: true,
    type: 'text',
    placeholder: 'Téléphone du facturier',
    icon: 'heroPhone',
    default: '',
    minLength: 8,
    maxLength: 10,
    pattern: '^[0-9]{8,10}$',
  },
  {
    field_id: 'address',
    field_name: 'Adresse du facturier',
    required: true,
    type: 'text',
    placeholder: 'Adresse du facturier',
    icon: 'heroMapPin',
    default: '',
  },
  {
    field_id: 'email',
    field_name: 'Email du facturier',
    required: true,
    type: 'email',
    placeholder: 'Email du facturier',
    icon: 'heroMail',
    default: '',
  },
  {
    field_id: 'type',
    field_name: 'Type de facturier',
    required: true,
    type: 'select',
    placeholder: 'Type de facturier',
    icon: 'heroLockClosed',
    default: '',
    options: [
      { value: 'PRE', label: 'Prépayé' },
      { value: 'POST', label: 'Postpayé' },
    ],
  }
];

export const typeCarteFields = [
  {
    field_id: 'name',
    field_name: 'Nom du type de carte',
    required: true,
    type: 'text',
    placeholder: 'Nom du type de carte',
    icon: 'heroUser',
    default: '',
  },
 
  {
    field_id: 'logo',
    field_name: 'Logo du type de carte',
    required: false,
    type: 'file',
    placeholder: 'Logo du type de carte',
    icon: 'heroPhotograph',
    default: '',
  },
];


export const feesFields = [
  {
    field_id: 'service_id',
    field_name: 'Service',
    required: true,
    type: 'select',
    placeholder: 'Service',
    icon: 'heroBuildingOffice2',
    default: '',
    options: [],
  },

   {
    field_id: 'percentage',
    field_name: 'Pourcentage',
    required: true,
    type: 'number',
    placeholder: 'Pourcentage',
    icon: 'heroPercent',
    default: '',
  },

  {
    field_id: 'name',
    field_name: 'Nom du frais',
    required: true,
    type: 'text',
    placeholder: 'Nom du frais',
    icon: 'heroBanknotes',
    default: '',
  },
  {
    field_id: 'amount',
    field_name: 'Montant',
    required: true,
    type: 'number',
    placeholder: 'Montant',
    icon: 'heroBanknotes',
    default: '',
    min: 1,
  },
  {
    field_id: 'fee_type',
    field_name: 'Type',
    required: true,
    type: 'select',
    options: [
      { value: 'FIXE', label: 'Fixe' },
      { value: 'PERCENT', label: 'Pourcentage' },
    ],
    placeholder: 'Type',
    icon: 'heroLockClosed',
    default: '',
  },
  {
    field_id: 'min_amount',
    field_name: 'Montant minimum',
    required: true,
    type: 'number',
    placeholder: 'Montant minimum',
    icon: 'heroBanknotes',
    default: '',
    min: 0,
  },
  {
    field_id: 'max_amount',
    field_name: 'Montant maximum',
    required: true,
    type: 'number',
    placeholder: 'Montant maximum',
    icon: 'heroBanknotes',
    default: '',
    min: 1,
  },
 
];  


export const clientsFields = [
  {
    field_id: 'racine',
    field_name: 'Racine compte',
    required: true,
    type: 'text',
    placeholder: 'Racine compte',
  },
  {
    field_id: 'fullname',
    field_name: 'Nom complet',
    required: true,
    type: 'text',
    placeholder: 'Nom complet',
  },
  {
    field_id: 'email',
    field_name: 'Email',
    required: true,
    type: 'email',
    placeholder: 'Email',
  },
  {
    field_id: 'bith_date',
    field_name: 'Date de naissance',
    required: true,
    type: 'date',
    placeholder: 'Date de naissance',
  },
  {
    field_id: 'adress',
    field_name: 'Adresse',
    required: true,
    type: 'text',
    placeholder: 'Adresse',
  },
  {
    field_id: 'type_client',
    field_name: 'Type de client',
    required: true,
    type: 'select',
    placeholder: 'Type de client',
    options: [
      { value: 'PARTICULAR', label: 'Particulier' },
      { value: 'BUSINESS', label: 'Entreprise' },
      { value: 'ORGANIZATION', label: 'Organisation' },
      { value: 'OTHER', label: 'Autre' },
    ],  
    default: '',
  },
 
  {
    field_id: 'secret_code',
    field_name: 'Code secret',
    required: true,
    type: 'text',
    placeholder: 'Code secret',
    default: '',
  },
];

export const typeAccountFields = [
  {
    field_id: 'name',
    field_name: 'Nom du type de compte',
    required: true,
    type: 'text',
    placeholder: 'Nom du type de compte',
  },
  {
    field_id: 'description',
    field_name: 'Description du type de compte',
    required: false,
    type: 'textarea',
    placeholder: 'Description du type de compte',
  },
];
export const clientContactFields = [
  {
    field_id: 'value',
    field_name: 'Valeur',
    required: true,
    type: 'text',
    placeholder: 'Valeur',
    default: '',
  },
  {
    field_id: 'type',
    field_name: 'Type',
    required: true,
    type: 'select',
    placeholder: 'Type',
    options: [
      { value: 'PHONE', label: 'Téléphone' },
      { value: 'EMAIL', label: 'Email' },
      { value: 'ADDRESS', label: 'Adresse' },
    ],
    default: '',
  },
  {
    field_id: 'default',
    field_name: 'Principal',
    required: true,
    type: 'select',
    placeholder: 'Principal',
    options: [
      { value: true, label: 'Oui' },
      { value: false, label: 'Non' },
    ],
    default: '',
  },
];

export const feesServicesFields = [
  {
    field_id: 'service_id',
    field_name: 'Service',
    required: true,
    type: 'select',
    placeholder: 'Service',
    icon: 'heroBuildingOffice2',
    default: '',
    options: [
      { value: 1, label: 'Service 1' },
      { value: 2, label: 'Service 2' },
      { value: 3, label: 'Service 3' },
      { value: 4, label: 'Service 4' },
      { value: 5, label: 'Service 5' },
      { value: 6, label: 'Service 6' },
      { value: 7, label: 'Service 7' },
      { value: 8, label: 'Service 8' },
      { value: 9, label: 'Service 9' },
    ],
  },
];

export const roleFields = [
  {
    field_id: 'name',
    field_name: 'Nom du rôle',
    required: true,
    type: 'text',
    placeholder: 'Nom du rôle',
  },
  {
    field_id: 'description',
    field_name: 'Description du rôle',
    required: false,
    type: 'textarea',
    placeholder: 'Description du rôle',
  },
];

export const typeDocumentFields = [
  {
    field_id: 'name',
    field_name: 'Nom du type de document',
    required: true,
    type: 'text',
    placeholder: 'Nom du type de document',
  },
  {
    field_id: 'description',
    field_name: 'Description du type de document',
    required: false,
    type: 'textarea',
    placeholder: 'Description du type de document',
  },
];

export const typePieceFields = [
  {
    field_id: 'name',
    field_name: 'Nom du type de pièce',
    required: true,
    type: 'text',
    placeholder: 'Nom du type de pièce',
  },
  {
    field_id: 'description',
    field_name: 'Description du type de pièce',
    required: false,
    type: 'textarea',
    placeholder: 'Description du type de pièce',
  },
];