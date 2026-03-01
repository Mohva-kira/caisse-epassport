import { Routes } from '@angular/router';
import { Auth } from './pages/auth/auth';
import { Dashboard } from './pages/dashboard/dashboard';
import { DashboardAdmin } from './admin/dashboard/dashboard';
import { Depot } from './pages/depot/depot';
import { Retrait } from './pages/retrait/retrait';
import { Factures } from './pages/factures/factures';
import { Cartes } from './pages/cartes/cartes';
import { Activity } from './pages/activity/activity';
import { AuthLayout } from '../auth-layout/auth-layout';
import { Agents } from './pages/agents/agents';
import { Reseaux } from './admin/reseaux/reseaux';
import { AchatCredit } from './pages/achat-credit/achat-credit';
import { Comptes } from './pages/comptes/comptes';
import { authGuard } from './auth-guard';
import { Services } from './pages/services/services';
import { Facturier } from './pages/facturier/facturier';
import { TypeCarte } from './pages/type-carte/type-carte';
import { Users } from './pages/users/users';
import { Profil } from './pages/profil/profil';
import { Epassport } from './pages/epassport/epassport';
import { Fees } from './admin/fees/fees';
import { Reclamation } from './pages/reclamation/reclamation';
import { Clients } from './admin/clients/clients';
import { TypeAccount } from './admin/type-account/type-account';
import { TypePieces } from './admin/type-pieces/type-pieces';
import { OpeningAccount } from './admin/opening-account/opening-account';
import { MonReseau } from './pages/mon-reseau/mon-reseau';
import { Zones } from './pages/zones/zones';
import { Roles } from './admin/roles/roles';
import { TypeDocuments } from './admin/type-documents/type-documents';
import { Pays } from './pages/pays/pays';
import { Communes } from './pages/communes/communes';
import { Quartiers } from './pages/quartiers/quartiers';
import { Villes } from './pages/villes/villes';
import { Currency } from './admin/currency/currency';
import { AgentService } from './admin/agent-service/agent-service';
import { TypePassport } from './admin/type-passport/type-passport';
import { TypeVoucher } from './admin/type-voucher/type-voucher';
import { Menus } from './admin/menus/menus';


export const routes: Routes = [
    {
        path: 'auth',
        component: Auth,
       
    
      },
    
    {
        path: '',
        redirectTo: 'auth',
        pathMatch: 'full'

    },
    {
        path: 'admin/dashboard',
        component: DashboardAdmin,
        data: { title: 'Tableau de bord', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/reseau',
        component: Reseaux,
        data: { title: 'Gestion du réseau', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'mon-reseau',
        component: MonReseau,
        data: { title: 'Mon réseau', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/type-cartes',
        component: TypeCarte,
        data: { title: 'Les types de cartes', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    
    {
        path: 'admin/depot',
        component: Depot,
        data: { title: 'Dépôts', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/retrait',
        component: Retrait,
        data: { title: 'Retraits', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/cartes',
        component: Cartes,
        data: { title: 'Gestion des rechargement des cartes', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/paiement/factures',
        component: Factures,
        data: { title: 'Gestion des paiements de factures', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/paiement/epassport',
        component: Epassport,
        data: { title: 'Gestion des paiements epassports', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/clients',
        component: Clients,
        data: { title: 'Gestion des clients', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/facturiers',
        component: Facturier,
        data: { title: 'Les facturiers', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/achat_credit',
        component: AchatCredit,
        data: { title: 'Achat de credit', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'dashboard',
        component: Dashboard,
        data: { title: 'Tableau de bord', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/agents',
        component: Agents,
        data: { title: 'Agents', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/zone',
        component: Zones,
        data: { title: 'Gestion des zones', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/frais',
        component: Fees,
        data: { title: 'Frais', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/users',
        component: Users,
        data: { title: 'Utilisateurs', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/reclamations',
        component: Reclamation,
        data: { title: 'Réclamations', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/opening-accounts',
        component: OpeningAccount,
        data: { title: 'Ouvertures de comptes', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/type-accounts',
        component: TypeAccount,
        data: { title: 'Types de comptes', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/type-pieces',
        component: TypePieces,
        data: { title: 'Types de pièces', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/parametres/param-agent-service',
        component: AgentService,
        data: { title: 'Paramètres de l\'agent', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/parametres/type-passport',
        component: TypePassport,
        data: { title: 'Types de passeport', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/parametres/type-voucher',
        component: TypeVoucher,
        data: { title: 'Types de vouchers', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/parametres/menus',
        component: Menus,
        data: { title: 'Menus', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/parametres/roles',
        component: Roles,
        data: { title: 'Rôles', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    // {
    //     path: 'admin/type-documents',
    //     component: DocumentType,
    //     data: { title: 'Types de documents', roles: ['ADMIN'] },
    //     canActivate: [authGuard]
    // },
    {
        path: 'profil',
        component: Profil,
        data: { title: 'Mon profil' },
        canActivate: [authGuard]
    },
    {
        path: 'operations/depot',
        component: Depot,
        data: { title: 'Dépôt', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'operations/retraits',
        component: Retrait,
        data: { title: 'Retraits', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'operations/paiement/factures',
        component: Factures,
        data: { title: 'Paiement de factures', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'operations/rechargement-cartes',
        component: Cartes,
        data: { title: 'Rechargement des cartes', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'operations/ouvertures-comptes',
        component: Comptes,
        data: { title: 'Ouvertures de comptes', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'operations/paiement/epassport',
        component: Epassport,
        data: { title: 'Epassport', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'operations/achat-credit',
        component: AchatCredit,
        data: { title: 'Achat de credit', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'activites',
        component: Activity,
        data: { title: 'Mes activités', roles: ['AGENT', 'SOUS_AGENT'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/roles',
        component: Roles,
        data: { title: 'Les rôles', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/type-doc',
        component: TypeDocuments,
        data: { title: 'Types de documents', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/services',
        component: Services,
        data: { title: 'Les services', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/quartier',
        component: Quartiers,
        data: { title: 'Les quartiers', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/currency',
        component: Currency,
        data: { title: 'Les devises', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/commune',
        component: Communes,
        data: { title: 'Les communes', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/pays',
            component: Pays,
        data: { title: 'Les pays', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
    {
        path: 'admin/ville',
        component: Villes,
        data: { title: 'Les villes', roles: ['ADMIN'] },
        canActivate: [authGuard]
    },
];
