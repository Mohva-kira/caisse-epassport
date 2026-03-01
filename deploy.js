const readline = require('readline');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Charger les variables d'environnement depuis le fichier .env
try {
  require('dotenv').config();
} catch (error) {
  // Fallback: charger manuellement le fichier .env si dotenv n'est pas installé
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('#')) {
        const [key, ...valueParts] = trimmedLine.split('=');
        if (key && valueParts.length > 0) {
          const value = valueParts.join('=').trim();
          process.env[key.trim()] = value;
        }
      }
    });
  }
}

const { DEPLOY_USERNAME, DEPLOY_PASSWORD, DEPLOY_HOST, DEPLOY_PORT, DEPLOY_PATH, DEPLOY_ALIAS, DEPLOY_DOMAIN, DEPLOY_API_BACKEND, DEPLOY_NGINX_CONFIG_FILE } = process.env;

// Configuration de déploiement unifiée
const CONFIG = {
  // Build configuration
  localBuildPath: './dist/dashboard/browser',
  archiveName: 'agency_banking.tar.gz',
  
  // Server configuration
  remoteHost: DEPLOY_HOST,
  remoteUser: DEPLOY_USERNAME,
  remotePort: DEPLOY_PORT,
  remotePath: DEPLOY_PATH,
  
  // Web server configuration
  alias: DEPLOY_ALIAS,
  domain: DEPLOY_DOMAIN,
  apiBackend: DEPLOY_API_BACKEND,
  
  // Files
  nginxConfigFile: DEPLOY_NGINX_CONFIG_FILE,
  htaccessFile: '.htaccess'
};

// Interface readline pour l'interaction utilisateur
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// ============================================
// FONCTIONS DE CONFIGURATION SERVEUR WEB
// ============================================

// Fonction pour créer le fichier de configuration Nginx
function createNginxConfig() {
  const nginxContent = `server {
    # Écoute sur le port 80 (SANS default_server pour éviter les conflits)
    # IMPORTANT: Si un autre projet utilise déjà default_server, cette config
    # fonctionnera en complément grâce aux locations spécifiques
    listen 80;
    listen [::]:80;

    # Server name spécifique pour éviter les conflits avec d'autres projets
    # Utilise l'IP ou le domaine configuré, ou _ pour accepter toutes les requêtes
    # Cette config fonctionne en complément d'un autre default_server existant
    # Les locations spécifiques (/agency_banking_backoffice/) seront toujours matchées
    server_name 172.10.10.51 _;

    # Racine générale pour les autres locations
    root /var/www;
    index index.html index.htm;

    # ============================================
    # GESTION DE L'APPLICATION ANGULAR
    # ============================================
    
    # Redirige /agency_banking_backoffice (sans slash) vers /agency_banking_backoffice/
    # Évite les erreurs 404 sur l'URL sans slash final
    location = /agency_banking {
        return 301 /agency_banking/;
    }

    # Assets statiques avec cache (DOIT être AVANT la location principale)
    # Priorité élevée pour capturer les fichiers statiques avant le fallback
    # Utilisation de root au lieu d'alias pour les regex (meilleure compatibilité)
    location ~* ^/agency_banking/.+.(js|mjs|css|png|jpg|jpeg|gif|ico|svg|woff2?|ttf|eot|json|map)$ {
        root /var/www;
        access_log off;
        expires 1y;
        add_header Cache-Control "public, immutable" always;
        # Pour les assets, erreur 404 si fichier inexistant (pas de fallback)
        try_files $uri =404;
    }

    # Location principale avec alias pour l'application Angular
    # Utilisation de ^~ pour priorité élevée et alias pour résolution correcte des chemins
    location ^~ /agency_banking/ {
        # Alias pointe directement vers le dossier de l'application
        alias /var/www/agency_banking/;
        
        # Index par défaut
        index index.html;
        
        # Gestion des fichiers et fallback vers index.html pour le routing Angular
        # $uri : essaie de servir le fichier demandé
        # $uri/ : essaie de servir comme répertoire
        # /agency_banking_backoffice/index.html : fallback pour toutes les routes Angular
        try_files $uri $uri/ /agency_banking/index.html;
        
        # Headers de sécurité
        add_header X-Content-Type-Options nosniff always;
        add_header X-Frame-Options DENY always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header Referrer-Policy "strict-origin-when-cross-origin" always;
        
        # Configuration spécifique pour index.html (pas de cache)
        location = /agency_banking/index.html {
            alias /var/www/agency_banking/index.html;
            add_header Cache-Control "no-cache, no-store, must-revalidate" always;
            add_header Pragma "no-cache" always;
            add_header Expires "0" always;
        }
    }

    # Gestion des routes Angular sans slash final (ex: /agency_banking/auth)
    # Cette location capture les routes qui ne se terminent pas par un slash
    # Les fichiers statiques sont déjà gérés par la location regex précédente
    # Cette location sert directement index.html pour le routing Angular
    location ~ ^/agency_banking/([^/]+)$ {
        alias /var/www/agency_banking/index.html;
        # Headers de sécurité
        add_header X-Content-Type-Options nosniff always;
        add_header X-Frame-Options DENY always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header Referrer-Policy "strict-origin-when-cross-origin" always;
        # Pas de cache pour index.html
        add_header Cache-Control "no-cache, no-store, must-revalidate" always;
        add_header Pragma "no-cache" always;
        add_header Expires "0" always;
    }

    # ============================================
    # GESTION DES ERREURS
    # ============================================
    
    # Page d'erreur personnalisée pour 404
    error_page 404 /404.html;
    location = /404.html {
        root /usr/share/nginx/html;
    }
    
    # Pages d'erreur pour erreurs serveur (500, 502, 503, 504)
    error_page 500 502 503 504 /50x.html;
    location = /50x.html {
        root /usr/share/nginx/html;
    }

    # ============================================
    # LOCATION PAR DÉFAUT
    # ============================================
    
    # Location par défaut pour la racine (autres applications)
    location / {
        try_files $uri $uri/ =404;
    }

    # ============================================
    # LOGS
    # ============================================
    
    access_log /var/log/nginx/agency_banking_access.log;
    error_log  /var/log/nginx/agency_banking_error.log warn;
}
`;

  const nginxConfigPath = path.join(CONFIG.localBuildPath, CONFIG.nginxConfigFile);
  
  try {
    if (!fs.existsSync(CONFIG.localBuildPath)) {
      fs.mkdirSync(CONFIG.localBuildPath, { recursive: true });
    }
    
    fs.writeFileSync(nginxConfigPath, nginxContent);
    console.log('✅ Configuration Nginx créée');
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de la création du fichier Nginx:', error.message);
    return false;
  }
}

// Fonction pour créer le fichier .htaccess (Apache)
function createHtaccessFile() {
  const htaccessContent = `# Configuration MIME types pour Angular
<IfModule mod_mime.c>
    AddType application/javascript .js
    AddType application/javascript .mjs
    AddType text/css .css
    AddType application/json .json
    AddType image/svg+xml .svg
    AddType font/woff2 .woff2
    AddType font/woff .woff
    AddType font/ttf .ttf
</IfModule>

# Configuration pour SPA Angular
<IfModule mod_rewrite.c>
    RewriteEngine On
    
    # Redirection vers index.html pour les routes Angular
    RewriteBase /${CONFIG.alias}/
    RewriteRule ^index\\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /${CONFIG.alias}/index.html [L]
</IfModule>

# Headers de sécurité
<IfModule mod_headers.c>
    Header always set X-Content-Type-Options nosniff
    Header always set X-Frame-Options DENY
    Header always set X-XSS-Protection "1; mode=block"
    
    # Cache pour les assets statiques
    <FilesMatch "\\.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$">
        Header set Cache-Control "max-age=31536000, public"
    </FilesMatch>
    
    # Pas de cache pour index.html
    <FilesMatch "\\.html$">
        Header set Cache-Control "no-cache, no-store, must-revalidate"
        Header set Pragma "no-cache"
        Header set Expires 0
    </FilesMatch>
</IfModule>

# Compression gzip
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
    AddOutputFilterByType DEFLATE application/json
</IfModule>`;

  const htaccessPath = path.join(CONFIG.localBuildPath, CONFIG.htaccessFile);
  
  try {
    fs.writeFileSync(htaccessPath, htaccessContent.trim());
    console.log('✅ Fichier .htaccess créé pour Apache');
    return true;
  } catch (error) {
    console.error('❌ Erreur lors de la création du fichier .htaccess:', error.message);
    return false;
  }
}

// ============================================
// FONCTIONS DE BUILD ET DÉPLOIEMENT
// ============================================

// Fonction pour vérifier les prérequis
function checkPrerequisites() {
  console.log('🔍 Vérification des prérequis...');
  
  try {
    // Vérifier Node.js
    const nodeVersion = execSync('node --version', { encoding: 'utf8' }).trim();
    console.log(`✅ Node.js: ${nodeVersion}`);
    
    // Vérifier npm
    const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
    console.log(`✅ npm: ${npmVersion}`);
    
    // Vérifier Angular CLI
    try {
      execSync('ng version', { encoding: 'utf8', stdio: 'ignore' });
      console.log('✅ Angular CLI installé');
    } catch (error) {
      throw new Error('Angular CLI non installé. Exécutez: npm install -g @angular/cli');
    }
    
    // Vérifier si on est dans un projet Angular
    if (!fs.existsSync('angular.json')) {
      throw new Error('Fichier angular.json introuvable. Êtes-vous dans un projet Angular ?');
    }
    console.log('✅ Projet Angular détecté');
    
    // Vérifier les node_modules
    if (!fs.existsSync('node_modules')) {
      console.log('📦 Installation des dépendances...');
      execSync('npm install', { stdio: 'inherit' });
    }
    console.log('✅ Dépendances vérifiées');
    
  } catch (error) {
    console.error('❌ Prérequis manquants:', error.message);
    throw error;
  }
}

// Fonction pour nettoyer avant le build
function cleanBefore() {
  console.log('🧹 Nettoyage avant build...');
  
  try {
    if (fs.existsSync('./dist')) {
      if (process.platform === 'win32') {
        execSync('rmdir /s /q dist', { stdio: 'ignore' });
      } else {
        execSync('rm -rf dist', { stdio: 'ignore' });
      }
      console.log('✅ Dossier dist supprimé');
    }
  } catch (error) {
    console.warn('⚠️  Nettoyage partiel:', error.message);
  }
}

// Fonction pour build optimisé
async function optimizeBuildSafe() {
  console.log('🔧 Build de production...');
  
  try {
    console.log('🏗️  Lancement du build de production...');
    execSync(`ng build --base-href=/agency_banking/`, { 
      stdio: 'inherit',
      timeout: 300000 // 5 minutes timeout
    });
    
    console.log('✅ Build de production terminé');
    
    // Vérifier que le dossier de build existe
    if (!fs.existsSync(CONFIG.localBuildPath)) {
      const alternatePaths = [
        './dist/dashboard',
        './dist',
        './dist/marchand/browser',
        './dist/marchand'
      ];
      
      let foundPath = null;
      for (const altPath of alternatePaths) {
        if (fs.existsSync(altPath)) {
          foundPath = altPath;
          break;
        }
      }
      
      if (foundPath) {
        CONFIG.localBuildPath = foundPath;
        console.log(`✅ Dossier de build trouvé: ${foundPath}`);
      } else {
        throw new Error(`Dossier de build introuvable. Vérifiez le chemin: ${CONFIG.localBuildPath}`);
      }
    }
    
    // Valider et corriger le index.html
    validateIndexHtml();
    
    // Analyser la taille des fichiers
    analyzeBundleSize();
    
  } catch (error) {
    console.error('❌ Erreur lors du build:', error.message);
    throw error;
  }
}

// Fonction pour valider et corriger le index.html
function validateIndexHtml() {
  const indexPath = path.join(CONFIG.localBuildPath, 'index.html');
  
  if (fs.existsSync(indexPath)) {
    let indexContent = fs.readFileSync(indexPath, 'utf8');
    
    // Vérifier et corriger le base href
    const expectedBaseHref = `/${CONFIG.alias}/`;
    if (!indexContent.includes(`<base href="${expectedBaseHref}">`)) {
      console.log('🔧 Correction du base href dans index.html...');
      indexContent = indexContent.replace(
        /<base href="[^"]*">/,
        `<base href="${expectedBaseHref}">`
      );
      fs.writeFileSync(indexPath, indexContent);
      console.log('✅ Base href corrigé');
    } else {
      console.log('✅ Base href déjà correct');
    }
  } else {
    console.warn('⚠️  Fichier index.html introuvable');
  }
}

// Fonction pour analyser la taille du bundle
function analyzeBundleSize() {
  console.log('📊 Analyse de la taille du bundle...');
  
  const distPath = CONFIG.localBuildPath;
  let totalSize = 0;
  
  if (!fs.existsSync(distPath)) {
    console.error('❌ Dossier de build introuvable pour l\'analyse');
    return;
  }
  
  try {
    const files = fs.readdirSync(distPath);
    files.forEach(file => {
      const filePath = path.join(distPath, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isFile()) {
        totalSize += stats.size;
        const sizeKB = (stats.size / 1024).toFixed(2);
        
        if (file.endsWith('.js')) {
          const indicator = stats.size > 500000 ? '🔴' : stats.size > 250000 ? '🟡' : '🟢';
          console.log(`${indicator} ${file}: ${sizeKB} KB`);
        }
      }
    });
    
    const totalMB = (totalSize / (1024 * 1024)).toFixed(2);
    console.log(`📦 Taille totale: ${totalMB} MB`);
    
  } catch (error) {
    console.warn('⚠️  Impossible d\'analyser la taille:', error.message);
  }
}

// Fonction pour demander le mot de passe SSH
async function promptPassword() {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    rl.question('🔑 Entrez votre mot de passe SSH : ', (password) => {
      rl.close();
      resolve(password);
    });
  });
}

// Fonction pour demander le type de serveur web
async function promptServerType() {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    rl.question('🌐 Quel serveur web utilisez-vous ? (nginx/apache): ', (serverType) => {
      rl.close();
      resolve(serverType.toLowerCase());
    });
  });
}

// Variable globale pour stocker l'environnement SSH détecté
let sshEnvironment = null;

// Fonction pour détecter l'environnement SSH disponible
function detectSSHEnvironment() {
  if (sshEnvironment) {
    return sshEnvironment; // Retourner le cache si déjà détecté
  }

  const env = {
    hasWSL: false,
    hasNativeSSH: false,
    useWSL: false,
    sshPrefix: '',
    sshpassPrefix: ''
  };

  // Vérifier WSL
  try {
    execSync('wsl --version', { stdio: 'ignore' });
    env.hasWSL = true;
    env.useWSL = true;
    env.sshPrefix = 'wsl';
    env.sshpassPrefix = 'wsl sshpass';
  } catch (error) {
    // WSL non disponible
  }

  // Vérifier OpenSSH natif Windows
  try {
    execSync('ssh -V', { stdio: 'ignore' });
    env.hasNativeSSH = true;
  } catch (error) {
    // OpenSSH non disponible
  }

  sshEnvironment = env;
  return env;
}

// Fonction helper pour générer une commande SSH avec mot de passe
function buildSSHCommand(password, command, options = {}) {
  const env = detectSSHEnvironment();
  
  if (!env.useWSL) {
    throw new Error('WSL requis pour utiliser sshpass avec mots de passe. Installez WSL ou configurez des clés SSH.');
  }

  const port = options.port || CONFIG.remotePort;
  const timeout = options.timeout ? `-o ConnectTimeout=${options.timeout}` : '';
  const strictHostKey = options.strictHostKey !== false ? '-o StrictHostKeyChecking=no' : '';
  
  return `${env.sshpassPrefix} -p "${password}" ssh ${strictHostKey} ${timeout} -p ${port} ${CONFIG.remoteUser}@${CONFIG.remoteHost} "${command}"`;
}

// Fonction helper pour générer une commande SCP avec mot de passe
function buildSCPCommand(password, localPath, remotePath, options = {}) {
  const env = detectSSHEnvironment();
  
  if (!env.useWSL) {
    throw new Error('WSL requis pour utiliser sshpass avec mots de passe. Installez WSL ou configurez des clés SSH.');
  }

  const port = options.port || CONFIG.remotePort;
  const strictHostKey = options.strictHostKey !== false ? '-o StrictHostKeyChecking=no' : '';
  const normalizedPath = localPath.replace(/\\/g, '/');
  
  return `${env.sshpassPrefix} -p "${password}" scp ${strictHostKey} -P ${port} "${normalizedPath}" ${CONFIG.remoteUser}@${CONFIG.remoteHost}:${remotePath}`;
}

// Fonction pour vérifier la connexion SSH
async function testSSHConnection(password) {
  try {
    console.log('🔍 Test de la connexion SSH...');
    
    const sshEnv = detectSSHEnvironment();
    
    if (!sshEnv.hasWSL && !sshEnv.hasNativeSSH) {
      console.error('\n❌ Aucun environnement SSH détecté.');
      console.log('\n📋 Solutions disponibles:');
      console.log('   1. Installer WSL (recommandé):');
      console.log('      wsl --install');
      console.log('      Puis redémarrer votre ordinateur.');
      console.log('\n   2. Installer OpenSSH natif Windows:');
      console.log('      Ouvrez "Paramètres" > "Applications" > "Fonctionnalités optionnelles"');
      console.log('      Recherchez "OpenSSH Client" et installez-le.');
      console.log('\n   3. Utiliser des clés SSH au lieu de mots de passe');
      console.log('      (nécessite une modification du script pour supporter les clés SSH)');
      throw new Error('WSL ou OpenSSH non disponible. Veuillez installer l\'un des deux.');
    }

    if (sshEnv.hasWSL) {
      // Utiliser WSL avec sshpass
      try {
        execSync('wsl which sshpass', { stdio: 'ignore' });
      } catch (error) {
        console.log('📦 Installation de sshpass dans WSL...');
        try {
          execSync('wsl sudo apt-get update && sudo apt-get install -y sshpass', { stdio: 'inherit' });
        } catch (installError) {
          console.warn('⚠️  Échec de l\'installation automatique de sshpass.');
          console.log('   Veuillez installer sshpass manuellement dans WSL:');
          console.log('   wsl sudo apt-get install -y sshpass');
          throw new Error('sshpass non disponible dans WSL');
        }
      }
      
      const testCommand = buildSSHCommand(password, "echo 'Connexion SSH réussie'");
      execSync(testCommand, { stdio: 'inherit' });
      console.log('✅ Connexion SSH validée (via WSL)');
      return true;
    } else if (sshEnv.hasNativeSSH) {
      // Utiliser SSH natif Windows (nécessite des clés SSH ou une alternative)
      console.warn('⚠️  OpenSSH natif détecté, mais sshpass n\'est pas disponible sur Windows.');
      console.log('💡 Pour utiliser SSH natif, configurez des clés SSH:');
      console.log('   1. Générez une clé SSH: ssh-keygen -t rsa -b 4096');
      console.log('   2. Copiez la clé publique sur le serveur:');
      console.log(`      type $env:USERPROFILE\\.ssh\\id_rsa.pub | ssh ${CONFIG.remoteUser}@${CONFIG.remoteHost} "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"`);
      console.log('\n   Ou installez WSL pour utiliser sshpass avec mots de passe.');
      throw new Error('SSH natif nécessite des clés SSH. Installez WSL pour utiliser des mots de passe.');
    }
    
    return false;
  } catch (error) {
    console.error('❌ Échec de la connexion SSH:', error.message);
    return false;
  }
}

// Fonction pour configurer le serveur web distant
async function configureRemoteWebServer(password, serverType) {
  try {
    console.log(`🔧 Configuration du serveur ${serverType.toUpperCase()}...`);
    
    if (serverType === 'nginx') {
      // Configuration Nginx
      const nginxConfigPath = `/etc/nginx/sites-available/${CONFIG.nginxConfigFile}`;
      
      // Vérifier si la configuration existe déjà
      const configExists = await checkRemoteFile(password, nginxConfigPath);
      
      if (!configExists) {
        // Copier seulement si le fichier n'existe pas
        console.log(`📋 Copie de la configuration Nginx vers ${nginxConfigPath}...`);
        try {
          const copyCommand = buildSSHCommand(password, `cp ~/${CONFIG.nginxConfigFile} ${nginxConfigPath}`);
          execSync(copyCommand, { stdio: 'inherit' });
          console.log('✅ Configuration Nginx copiée');
        } catch (error) {
          console.warn(`⚠️  Échec de la copie de la configuration Nginx:`, error.message);
          throw error;
        }
      } else {
        console.log(`ℹ️  Configuration Nginx existe déjà dans ${nginxConfigPath} - copie ignorée`);
      }
      
      // Continuer avec le lien symbolique et la validation même si la config existe déjà
      const nginxCommands = [
        `ln -sf /etc/nginx/sites-available/${CONFIG.nginxConfigFile} /etc/nginx/sites-enabled/`,
        'nginx -t',
        'systemctl reload nginx'
      ];
      
      for (const command of nginxCommands) {
        try {
          console.log(`Exécution: ${command}`);
          const sshCommand = buildSSHCommand(password, command);
          execSync(sshCommand, { stdio: 'inherit' });
        } catch (error) {
          console.warn(`⚠️  Commande échouée: ${command}`);
          if (command.includes('nginx -t')) {
            throw error; // La validation Nginx est critique
          }
        }
      }
    } else if (serverType === 'apache') {
      // Configuration Apache
      const apacheCommands = [
        'a2enmod rewrite',
        'a2enmod headers',
        'a2enmod mime',
        'a2enmod deflate',
        'systemctl reload apache2'
      ];
      
      for (const command of apacheCommands) {
        try {
          const sshCommand = buildSSHCommand(password, command);
          execSync(sshCommand, { stdio: 'inherit' });
        } catch (error) {
          console.warn(`⚠️  Commande ignorée: ${command}`);
        }
      }
    }
    
    console.log(`✅ Configuration ${serverType.toUpperCase()} terminée`);
  } catch (error) {
    console.warn(`⚠️  Configuration ${serverType.toUpperCase()} partielle:`, error.message);
  }
}

// Fonction pour jouer une notification sonore
function playSound() {
  try {
    if (process.platform === 'win32') {
      console.log('\u0007'); // Bell character pour Windows
    } else if (process.platform === 'darwin') {
      execSync('afplay /System/Library/Sounds/Glass.aiff', { stdio: 'ignore' });
    } else {
      execSync('paplay /usr/share/sounds/alsa/Front_Left.wav', { stdio: 'ignore' });
    }
  } catch (error) {
    console.log('\u0007'); // Fallback
  }
}

// ============================================
// FONCTION PRINCIPALE DE DÉPLOIEMENT
// ============================================
// Fonction pour exécuter une commande SSH avec gestion d'erreur
async function executeSSHCommand(password, command, description) {
  try {
    console.log(`🔄 ${description}...`);
    const fullCommand = buildSSHCommand(password, command, { timeout: 30 });
    
    execSync(fullCommand, { 
      stdio: 'inherit',
      timeout: 60000 // 1 minute timeout par commande
    });
    
    console.log(`✅ ${description} - Terminé`);
    return true;
  } catch (error) {
    console.error(`❌ ${description} - Échec:`, error.message);
    return false;
  }
}

// Fonction pour vérifier l'existence d'un fichier distant
async function checkRemoteFile(password, filePath) {
  try {
    const command = `test -f ${filePath} && echo "EXISTS" || echo "NOT_EXISTS"`;
    const sshCommand = buildSSHCommand(password, command);
    const result = execSync(sshCommand, { 
      encoding: 'utf8',
      timeout: 10000
    }).trim();
    
    return result === 'EXISTS';
  } catch (error) {
    console.warn(`⚠️  Impossible de vérifier le fichier ${filePath}`);
    return false;
  }
}

// Fonction de déploiement sur le serveur corrigée
async function deployToServer(password) {
  try {
    console.log('🚀 Déploiement sur le serveur...');
    
    // 1. Vérifier que l'archive a bien été uploadée
    const archiveExists = await checkRemoteFile(password, `~/${CONFIG.archiveName}`);
    if (!archiveExists) {
      throw new Error(`Archive ${CONFIG.archiveName} non trouvée sur le serveur`);
    }
    console.log('✅ Archive détectée sur le serveur');
    
    // 2. Créer le répertoire de destination
    const createDirSuccess = await executeSSHCommand(
      password,
      `mkdir -p ${CONFIG.remotePath}`,
      'Création du répertoire de destination'
    );
    if (!createDirSuccess) {
      throw new Error('Impossible de créer le répertoire de destination');
    }
    
    // 3. Sauvegarder l'ancienne version si elle existe
    await executeSSHCommand(
      password,
      `if [ -d "${CONFIG.remotePath}" ] && [ "$(ls -A ${CONFIG.remotePath})" ]; then cp -r ${CONFIG.remotePath} ${CONFIG.remotePath}_backup_$(date +%Y%m%d_%H%M%S); fi`,
      'Sauvegarde de l\'ancienne version'
    );
    
    // 4. Nettoyer le répertoire de destination
    const cleanSuccess = await executeSSHCommand(
      password,
      `rm -rf ${CONFIG.remotePath}/* ${CONFIG.remotePath}/.*[!.] 2>/dev/null || true`,
      'Nettoyage du répertoire de destination'
    );
    
    // 5. Copier l'archive vers le répertoire de destination
    const copySuccess = await executeSSHCommand(
      password,
      `cp ~/${CONFIG.archiveName} ${CONFIG.remotePath}/`,
      'Copie de l\'archive'
    );
    if (!copySuccess) {
      throw new Error('Impossible de copier l\'archive');
    }
    
    // 6. Se placer dans le répertoire et extraire
    const extractSuccess = await executeSSHCommand(
      password,
      `cd ${CONFIG.remotePath} && tar -xzf ${CONFIG.archiveName}`,
      'Extraction de l\'archive'
    );
    if (!extractSuccess) {
      throw new Error('Impossible d\'extraire l\'archive');
    }
    
    // 7. Supprimer l'archive après extraction
    await executeSSHCommand(
      password,
      `rm -f ${CONFIG.remotePath}/${CONFIG.archiveName}`,
      'Suppression de l\'archive'
    );
    
    // 8. Configurer les permissions
    const permissionsSuccess = await executeSSHCommand(
      password,
      `chown -R www-data:www-data ${CONFIG.remotePath} && chmod -R 755 ${CONFIG.remotePath}`,
      'Configuration des permissions'
    );
    if (!permissionsSuccess) {
      console.warn('⚠️  Permissions non configurées - continuons...');
    }
    
    // 9. Nettoyer l'archive du home
    await executeSSHCommand(
      password,
      `rm -f ~/${CONFIG.archiveName}`,
      'Nettoyage du fichier temporaire'
    );
    
    // 10. Vérifier le déploiement
    const verifySuccess = await executeSSHCommand(
      password,
      `test -f ${CONFIG.remotePath}/index.html && echo "Déploiement vérifié"`,
      'Vérification du déploiement'
    );
    
    if (!verifySuccess) {
      throw new Error('Vérification du déploiement échouée - index.html non trouvé');
    }
    
    console.log('✅ Déploiement sur le serveur terminé avec succès');
    return true;
    
  } catch (error) {
    console.error('❌ Erreur lors du déploiement sur le serveur:', error.message);
    
    // Tentative de restauration en cas d'erreur
    console.log('🔄 Tentative de restauration...');
    const backupDir = `${CONFIG.remotePath}_backup_*`;
    await executeSSHCommand(
      password,
      `latest_backup=$(ls -td ${backupDir} 2>/dev/null | head -n1); if [ -n "$latest_backup" ]; then rm -rf ${CONFIG.remotePath} && mv "$latest_backup" ${CONFIG.remotePath}; echo "Restauration effectuée"; fi`,
      'Restauration de la sauvegarde'
    );
    
    throw error;
  }
}

// Fonction principale de déploiement mise à jour
async function deployComplete() {
  let password = '';
  let serverType = '';
  
  try {
    console.log('🚀 Démarrage du déploiement complet Angular...\n');
    console.log('='.repeat(50));
    console.log('🏦 AGENCY BANKING - DEPLOY COMPLET');
    console.log('='.repeat(50));
    
    // 1. Vérifier les prérequis
    checkPrerequisites();
    
    // 2. Nettoyer avant le build
    cleanBefore();
    
    // 3. Build optimisé et sécurisé
    await optimizeBuildSafe();
    
    // 4. Demander le type de serveur web
    serverType = await promptServerType();
    
    // 5. Créer les fichiers de configuration selon le serveur web
    switch (serverType) {
      case 'nginx':
        createNginxConfig();
        break;
      case 'apache':
        createHtaccessFile();
        break;
      default:
        console.log('📋 Création des deux configurations...');
        createNginxConfig();
        createHtaccessFile();
        serverType = 'nginx'; // Par défaut
        break;
    }
    
    // 6. Demander le mot de passe
    password = await promptPassword();
    
    // 7. Tester la connexion SSH
    const connectionSuccess = await testSSHConnection(password);
    if (!connectionSuccess) {
      throw new Error('Impossible de se connecter au serveur');
    }
    
    // 8. Créer l'archive
    console.log('📦 Création de l\'archive...');
    const archivePath = path.join(path.dirname(CONFIG.localBuildPath), CONFIG.archiveName);
    
    if (process.platform === 'win32') {
      execSync(`wsl tar -czf "${CONFIG.archiveName}" -C "${CONFIG.localBuildPath.replace(/\\/g, '/')}" .`, { 
        stdio: 'inherit',
        timeout: 120000 // 2 minutes pour l'archive
      });
      if (fs.existsSync(CONFIG.archiveName)) {
        fs.renameSync(CONFIG.archiveName, archivePath);
      }
    } else {
      execSync(`cd ${CONFIG.localBuildPath} && tar -czf ../${CONFIG.archiveName} *`, { stdio: 'inherit' });
    }
    console.log('✅ Archive créée');
    
    // 9. Upload de l'archive et du fichier de configuration
    console.log('📤 Upload des fichiers...');
    
    // Upload de l'archive avec retry
    let uploadSuccess = false;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`🔄 Tentative d'upload ${attempt}/3...`);
        const scpCommand = buildSCPCommand(password, archivePath, '~/');
        execSync(scpCommand, { 
          stdio: 'inherit',
          timeout: 300000 // 5 minutes pour l'upload
        });
        uploadSuccess = true;
        break;
      } catch (error) {
        console.warn(`⚠️  Tentative ${attempt} échouée:`, error.message);
        if (attempt === 3) {
          throw new Error('Upload impossible après 3 tentatives');
        }
        // Attendre 5 secondes avant de retry
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }
    
    if (!uploadSuccess) {
      throw new Error('Upload de l\'archive échoué');
    }
    
    // Upload de la configuration serveur web si Nginx
    if (serverType === 'nginx') {
      const nginxConfigPath = path.join(CONFIG.localBuildPath, CONFIG.nginxConfigFile);
      if (fs.existsSync(nginxConfigPath)) {
        try {
          const scpCommand = buildSCPCommand(password, nginxConfigPath, '~/');
          execSync(scpCommand, { stdio: 'inherit' });
          console.log('✅ Configuration Nginx uploadée');
        } catch (error) {
          console.warn('⚠️  Upload de la configuration Nginx échoué:', error.message);
        }
      }
    }
    
    console.log('✅ Fichiers uploadés');
    
    // 10. Déploiement sur le serveur (fonction corrigée)
    await deployToServer(password);
    
    // 11. Configurer le serveur web
    await configureRemoteWebServer(password, serverType);
    
    // 12. Nettoyage local
    console.log('🧹 Nettoyage local...');
    if (fs.existsSync(archivePath)) {
      fs.unlinkSync(archivePath);
    }
    console.log('✅ Nettoyage terminé');
    
    // 13. Affichage du résumé
    console.log('\n🎉 Déploiement complet réussi !');
    console.log('='.repeat(50));
    console.log(`🌐 Application disponible sur : http://${CONFIG.remoteHost}/${CONFIG.alias}/`);
    console.log(`🔧 Serveur web configuré : ${serverType.toUpperCase()}`);
    console.log(`📁 Chemin distant : ${CONFIG.remotePath}`);
    console.log('='.repeat(50));
    
    // Notification sonore
    playSound();
    
  } catch (error) {
    console.error('\n❌ Erreur de déploiement :', error.message);
    playSound();
    process.exit(1);
  }
}
// ============================================
// FONCTIONS UTILITAIRES
// ============================================

function showHelp() {
  console.log(`
🚀 Script de déploiement Angular complet

Usage: node deploy_complete.js [options]

Options:
  --help, -h     Afficher cette aide
  --config, -c   Afficher la configuration actuelle
  --test, -t     Tester uniquement la connexion SSH

Configuration actuelle:
  - Build path: ${CONFIG.localBuildPath}
  - Remote host: ${CONFIG.remoteHost}
  - Remote path: ${CONFIG.remotePath}
  - Remote user: ${CONFIG.remoteUser}
  - Alias: ${CONFIG.alias}
  - Domain: ${CONFIG.domain}

Fonctionnalités:
  ✅ Build automatique Angular
  ✅ Configuration Nginx/Apache
  ✅ Upload SSH sécurisé
  ✅ Configuration serveur distant
  ✅ Validation et optimisation
`);
}

function showConfig() {
  console.log('📋 Configuration complète:');
  console.log(JSON.stringify(CONFIG, null, 2));
}

// ============================================
// GESTION DES ARGUMENTS ET LANCEMENT
// ============================================

const args = process.argv.slice(2);

if (args.includes('--help') || args.includes('-h')) {
  showHelp();
  process.exit(0);
}

if (args.includes('--config') || args.includes('-c')) {
  showConfig();
  process.exit(0);
}

if (args.includes('--test') || args.includes('-t')) {
  (async () => {
    const password = await promptPassword();
    const success = await testSSHConnection(password);
    process.exit(success ? 0 : 1);
  })();
} else {
  // Lancement du script principal
  if (require.main === module) {
    deployComplete();
  }
}

module.exports = { deployComplete, CONFIG };