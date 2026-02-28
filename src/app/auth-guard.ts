import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';


import { routes } from './app.routes';
import { clearUserCache, currentUser, getHeaders } from './constants/state';
import { ToastService } from './components/toast-component/toats-service';

// Helper pour aplatir les menus avec enfants
function flattenMenus(menus: any[]): any[] {
  const out: any[] = [];
  const stack = [...(menus || [])];
  while (stack.length) {
    const m = stack.shift();
    if (!m) continue;
    out.push(m);
    if (Array.isArray(m.children) && m.children.length) {
      stack.unshift(...m.children);
    }
  }
  return out;
}

export function isTokenExpiredPayload(p: any): boolean {
  console.log('isTokenExpiredPayload check:', p);
  
  // Si p est null ou undefined, ne rien faire
  if (!p) {
    return false;
  }
  
  let isExpired = false;
  
  // Cas 1: HttpErrorResponse - vérifier err.status ou err.error
  if (p?.status === 401) {
    console.log('Token expired: HTTP status 401');
    isExpired = true;
  }
  
  // Cas 2: Objet de réponse direct avec code 401
  // Format: {"code":401,"message":"Session invalide ou expirée","data":null}
  const code = p?.code ?? p?.error?.code;
  if (code === 401) {
    console.log('Token expired: response code 401');
    isExpired = true;
  }
  
  // Cas 3: Si c'est un objet Error, essayer d'extraire l'erreur HTTP depuis le message
  if (p instanceof Error) {
    // Si l'erreur contient une référence à error.error, l'utiliser
    const errorObj = (p as any).error;
    if (errorObj) {
      return isTokenExpiredPayload(errorObj);
    }
  }
  
  // Cas 4: Vérifier le message pour détecter l'expiration
  const msg = (p?.message ?? p?.error?.message ?? '').toString().toLowerCase();
  if (msg && (msg.includes('token expir') || msg.includes('session invalide') || msg.includes('session expirée'))) {
    console.log('Token expired: message indicates expiration');
    isExpired = true;
  }
  
  // Si le token est expiré, gérer la déconnexion
  if (isExpired) {
    handleTokenExpiration();
    return true;
  }
  
  return false;
}

function handleTokenExpiration(): void {
  console.log('Handling token expiration: clearing storage and redirecting to login');
  
  // Nettoyer le localStorage pour supprimer toutes les données de session
  localStorage.clear();
  
  // Détecter l'alias du domaine si l'application est déployée avec un alias
  const baseHref = getBaseHref();
  let currentPath = window.location.pathname;
  
  // Si un alias est détecté et que le pathname commence par cet alias, le retirer pour éviter la duplication
  if (baseHref) {
    const aliasPath = baseHref.replace(/\/$/, ''); // Retirer le slash final
    if (currentPath.startsWith(aliasPath)) {
      currentPath = currentPath.substring(aliasPath.length) || '/';
    }
  }
  
  // Construire l'URL de redirection avec l'alias si présent
  const redirectPath = `/auth?redirect=${encodeURIComponent(currentPath)}&reason=session_expired`;
  const redirectUrl = baseHref ? `${baseHref.replace(/\/$/, '')}${redirectPath}` : redirectPath;
  
  // Utiliser window.location pour la redirection (fonctionne partout)
  window.location.href = redirectUrl;
}

/**
 * Détecte le base href de l'application (alias du domaine en production)
 * @returns Le base href avec le slash final, ou une chaîne vide si aucun alias n'est détecté
 */
function getBaseHref(): string {
  // Méthode 1: Vérifier la balise <base> dans le DOM
  const baseTag = document.querySelector('base');
  if (baseTag && baseTag.href) {
    try {
      const baseUrl = new URL(baseTag.href, window.location.origin);
      const basePath = baseUrl.pathname;
      // Si le base path n'est pas juste "/", c'est qu'il y a un alias
      if (basePath && basePath !== '/' && basePath !== '//') {
        return basePath.endsWith('/') ? basePath : `${basePath}/`;
      }
    } catch (e) {
      console.warn('Erreur lors de la lecture du base href:', e);
    }
  }
  
  // Méthode 2: Extraire l'alias depuis le pathname actuel
  // Si le pathname commence par quelque chose comme /agency_banking/, extraire cet alias
  const pathname = window.location.pathname;
  // Pattern pour détecter un alias: /alias/... (mais pas juste /)
  const aliasMatch = pathname.match(/^\/([^\/]+)\//);
  if (aliasMatch && aliasMatch[1]) {
    const alias = aliasMatch[1];
    // Ignorer les alias communs qui ne sont pas des alias de déploiement
    const commonPaths = ['auth', 'dashboard', 'admin', 'api', 'assets', 'favicon.ico'];
    if (!commonPaths.includes(alias.toLowerCase())) {
      return `/${alias}/`;
    }
  }
  
  // Aucun alias détecté (développement local ou déploiement à la racine)
  return '';
}

export const authGuard: CanActivateFn = (route, state) => {

  console.log('AuthGuard checking access for route:', route.routeConfig?.path, 'with data:', route.data);
  const router = inject(Router);
  const toastService = inject(ToastService);
    // const menuService = inject(MenusService);
  const header = getHeaders()
  const user = currentUser();

  if (!user) {
    localStorage.clear();
    router.navigate(['/auth'], { queryParams: { redirect: state.url } });
    return false;
  }

  // --- NEW: vérifier la présence d'un token dans le header ---
  const authHeader = String(header?.Authorization || '');
  const token = authHeader.replace(/^Bearer\s*/i, '').trim();
  if (!token) {
    console.warn('AuthGuard: token absent dans le header, logout');
    localStorage.clear();
    router.navigate(['/auth'], { queryParams: { redirect: state.url } });
    return false;
  }
  // --- END NEW ---

  // { changed code }
  // Vérifier localement l'expiration du JWT sans appeler le service des menus
  function isJwtExpired(tok: string): boolean {
    try {
      const parts = tok.split('.');
      if (parts.length < 2) return true;
      const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
      const exp = payload?.exp;

      console.log('JWT payload exp:', exp);
      if (!exp) return true;
      return Math.floor(Date.now() / 1000) >= Number(exp);
    } catch {
      return true;
    }
  }

  if (isJwtExpired(token)) {
    console.warn('AuthGuard: token expiré (vérification JWT), logout');
    localStorage.clear();
    router.navigate(['/auth'], { queryParams: { redirect: state.url } });
    return false;
  }

  // Vérification des rôles requis
  const requiredRoles = route.data?.['roles'] as string[] | undefined;

  console.log('requiredRoles', requiredRoles);
  console.log('userRole', user?.role?.name);
  if (requiredRoles && requiredRoles.length > 0) {
    const userRole = user?.role?.name;
    if (!userRole || !requiredRoles.includes(userRole)) {
      console.warn(`AuthGuard: accès refusé - rôle requis: ${requiredRoles.join(', ')}, rôle actuel: ${userRole}`);
      toastService.show('Vous n\'avez pas les permissions requises pour accéder à cette page','error');
      localStorage.clear();
      clearUserCache()
            
      router.navigate(['/auth'], { queryParams: { redirect: state.url } });
      return false;
    }
  }

  // Si on arrive ici, token présent et non expiré, et rôle autorisé -> continuer
  return true;

}

