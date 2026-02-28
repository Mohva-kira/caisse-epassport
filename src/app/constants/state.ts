export const services = () => [
  { id: 'DEPOT', name: 'Dépôt' },
  { id: 'RETRAIT', name: 'Retrait' }
]

let cachedUser: any = null;

export const currentUser = () => {
  // Si l'utilisateur est déjà en cache, le retourner directement
  if (cachedUser) {
    return cachedUser;
  }
  
  // Sinon, le récupérer du localStorage et le mettre en cache
  const userString = localStorage.getItem('agencyUser');
  if (userString) {
    try {
      cachedUser = JSON.parse(userString);
      return cachedUser;
    } catch (error) {
      console.error('Erreur lors du parsing de l\'utilisateur:', error);
      localStorage.removeItem('agencyUser'); // Nettoyer si corrompu
      return null;
    }
  }
  
  return null;
};

// Fonction pour mettre à jour le cache (à appeler lors de la connexion)
export const setCachedUser = (user: any) => {
  cachedUser = user;
  localStorage.setItem('agencyUser', JSON.stringify(user));
};

// Fonction pour vider le cache (à appeler lors de la déconnexion)
export const clearUserCache = () => {
  cachedUser = null;
  localStorage.removeItem('agencyUser');
};
export const getHeaders = () => {
  const user = currentUser();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${user ? user.token : ''}`,
  };
};

// Alternative : fonction qui retourne juste le token
export const getAuthToken = () => {
  const user = currentUser();
  return user ? user.token : '';
};


export const currentService = () => {
  const serviceString = localStorage.getItem('currentService');
  if (serviceString) {
    try {
      return JSON.parse(serviceString);
    } catch (error) {
      console.error('Erreur lors du parsing du service courant:', error);
      localStorage.removeItem('currentService'); // Nettoyer si corrompu
      return null;
    }
  }
  return null;
}
export const setCurrentService = (service: any) => {
  localStorage.setItem('currentService', JSON.stringify(service));
}