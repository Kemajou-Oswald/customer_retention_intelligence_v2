// Données réalistes pour 30 000 clients camerounais - ERP E3W

export interface Client {
  id: string;
  nom: string;
  prenom?: string; // Optionnel pour les entreprises
  type: 'Individu' | 'Entreprise';
  ville: string;
  agence: string;
  segment: 'Salariés' | 'Indépendants' | 'Entreprises';
  secteurActivite?: string; // Pour entreprises et indépendants
  employeur?: string; // Pour salariés
  encoursCreditFCFA: number;
  scoreDormance: number;
  scoreChurn: number;
  ancienneteAnnees: number;
  derniereTransactionJours: number;
  fluxEntrantsEvolutionPct: number;
  revenuMensuelFCFA: number; // Salaire pour salariés, CA mensuel pour entreprises
  nombreTransactionsMois: number;
  typologie?: 'PME' | 'Corporate' | 'Institutionnel'; // Nouveau
}

// Type pour l'historique des logs
export interface ActionLog {
  id: string;
  dateHeure: Date;
  utilisateur: string;
  typeAction: 'Analyse' | 'Action Marketing' | 'Appel Client' | 'SMS' | 'Email' | 'Visite';
  detail: string;
  clientId: string;
  clientNom: string;
  impactMesure?: string;
}

// Noms de famille camerounais réalistes
const patronymes = [
  'Ndongo', 'Abena', 'Kamga', 'Mballa', 'Ekedi', 'Nkotto', 'Fouda', 'Owona',
  'Ebogo', 'Biya', 'Njoya', 'Mboua', 'Tchoumi', 'Atangana', 'Essomba', 'Ndam',
  'Ndi', 'Ngono', 'Manga', 'Mani', 'Foka', 'Mvondo', 'Biwole', 'Bekono',
  'Feudjio', 'Tchaptchet', 'Djoumessi', 'Kuate', 'Talla', 'Fotso', 'Temgoua',
  'Njikam', 'Pouokam', 'Dongmo', 'Kengne', 'Tamekou', 'Wafo', 'Kenfack',
  'Moukouri', 'Dika', 'Bella', 'Essindi', 'Eba', 'Zambo', 'Nguini', 'Bisseck',
  'Ibrahim', 'Simplice', 'Marthe'
];

const prenoms = [
  'Véronique', 'Jean-Claude', 'Marie-Claire', 'Amadou', 'Fatima', 'Olivier',
  'Christine', 'Paul', 'Angèle', 'David', 'Sylvie', 'Henri', 'Jacqueline',
  'François', 'Berthe', 'Michel', 'Rosine', 'André', 'Claudine', 'Pierre',
  'Antoinette', 'Joseph', 'Véronique', 'Roger', 'Hélène', 'Pascal', 'Marceline',
  'Emmanuel', 'Brigitte', 'Alain', 'Thérèse', 'Charles', 'Odette', 'Marc',
  'Justine', 'Louis', 'Colette', 'Patrick', 'Simone', 'Bernard', 'Ibrahim',
  'Simplice', 'Marthe', 'Béatrice', 'Éric', 'Nadine', 'Rodrigue'
];

// Entreprises réelles/réalistes camerounaises
const entreprises = {
  grandesEntreprises: [
    { nom: 'SABC', secteur: 'Industrie Brassicole', typologie: 'Corporate' as const },
    { nom: 'Eneo Cameroun', secteur: 'Énergie', typologie: 'Corporate' as const },
    { nom: 'Camtel', secteur: 'Télécommunications', typologie: 'Institutionnel' as const },
    { nom: 'Cimencam', secteur: 'Cimenterie', typologie: 'Corporate' as const },
    { nom: 'SONARA', secteur: 'Raffinage Pétrolier', typologie: 'Institutionnel' as const },
    { nom: 'Chococam', secteur: 'Agroalimentaire', typologie: 'Corporate' as const },
    { nom: 'Total Cameroun', secteur: 'Hydrocarbures', typologie: 'Corporate' as const },
    { nom: 'Orange Cameroun', secteur: 'Télécommunications', typologie: 'Corporate' as const },
    { nom: 'MTN Cameroun', secteur: 'Télécommunications', typologie: 'Corporate' as const },
    { nom: 'BGFI Bank', secteur: 'Banque', typologie: 'Corporate' as const }
  ],
  pme: [
    { nom: 'Sarl TechnoSoft', secteur: 'Informatique', typologie: 'PME' as const },
    { nom: 'Boulangerie La Parisienne', secteur: 'Boulangerie', typologie: 'PME' as const },
    { nom: 'Transport Express Sahel', secteur: 'Transport', typologie: 'PME' as const },
    { nom: 'Menuiserie Moderne', secteur: 'Artisanat', typologie: 'PME' as const },
    { nom: 'Sarl Agro-Business', secteur: 'Agriculture', typologie: 'PME' as const },
    { nom: 'Pharmacie du Plateau', secteur: 'Santé', typologie: 'PME' as const },
    { nom: 'Garage Auto Plus', secteur: 'Automobile', typologie: 'PME' as const },
    { nom: 'Restaurant Le Safoutier', secteur: 'Restauration', typologie: 'PME' as const },
    { nom: 'Librairie Universitaire', secteur: 'Commerce', typologie: 'PME' as const },
    { nom: 'Pressing Royal', secteur: 'Services', typologie: 'PME' as const }
  ]
};

const villes = [
  'Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Bamenda', 
  'Ngaoundéré', 'Maroua', 'Kribi', 'Ebolowa', 'Dschang'
];

const agences = [
  'Douala Akwa', 'Douala Bonanjo', 'Douala Bonaberi', 'Douala Bépanda',
  'Yaoundé Centre', 'Yaoundé Bastos', 'Yaoundé Nlongkak', 'Yaoundé Mendong',
  'Bafoussam Centre', 'Garoua Principal', 'Bamenda Commercial',
  'Ngaoundéré', 'Maroua', 'Kribi Port', 'Ebolowa', 'Dschang'
];

const employeurs = [
  'Ministère des Finances', 'Ministère de la Santé', 'Enseignement Primaire',
  'Enseignement Secondaire', 'Université de Yaoundé I', 'Hôpital Central',
  'CNPS', 'Douanes Camerounaises', 'Police Nationale', 'Gendarmerie',
  'Eneo', 'Camtel', 'SONARA', 'Poste Camerounaise'
];

const secteursActivite = [
  'Commerce Général', 'Restauration', 'Transport', 'Artisanat',
  'Agriculture', 'Élevage', 'Informatique', 'Bâtiment',
  'Mécanique', 'Coiffure', 'Couture', 'Boulangerie'
];

// RÈGLE GLOBALE DE FORMATAGE - Séparateurs + Abréviation UNIQUEMENT >= 1M
export const formatFCFA = (montant: number): string => {
  // Abréviation UNIQUEMENT à partir de 1 million
  if (montant >= 1000000000) {
    return `${(montant / 1000000000).toFixed(1)} Md FCFA`;
  }
  if (montant >= 1000000) {
    return `${(montant / 1000000).toFixed(1)} M FCFA`;
  }
  // En dessous de 1M : TOUJOURS séparateurs de milliers, JAMAIS d'abréviation
  return `${montant.toLocaleString('fr-FR')} FCFA`;
};

// Formater les nombres (sans FCFA)
export const formatNumber = (nombre: number): string => {
  if (nombre >= 1000000000) {
    return `${(nombre / 1000000000).toFixed(1)} Md`;
  }
  if (nombre >= 1000000) {
    return `${(nombre / 1000000).toFixed(1)} M`;
  }
  return nombre.toLocaleString('fr-FR');
};

// Calculer le score de priorité EN POURCENTAGE (RÈGLE FONDAMENTALE)
export const calculatePriorityScore = (client: Client): number => {
  const risqueNormalise = (client.scoreChurn + client.scoreDormance) / 200; // 0-1
  const valeurNormalisee = Math.min(1, client.revenuMensuelFCFA / 5000000); // 0-1 (max à 5M)
  
  // Formule pondérée : 60% Risque, 40% Valeur
  const scoreRaw = (risqueNormalise * 0.6 + valeurNormalisee * 0.4) * 100;
  
  return Math.round(Math.min(100, scoreRaw));
};

// NOUVELLE LOGIQUE : Obtenir le badge de priorité RELATIF au segment
export const getPriorityBadge = (score: number, client: Client): { label: string; color: string; bgColor: string } => {
  // Déterminer si le client est TOP selon son segment
  const isTopTier = isClientTopTier(score, client);
  
  if (isTopTier) {
    return { label: 'TOP Prioritaire', color: '#dc2626', bgColor: '#fee2e2' };
  }
  
  // Seuils standards pour non-TOP
  if (score >= 70) return { label: 'Critique', color: '#dc2626', bgColor: '#fee2e2' };
  if (score >= 55) return { label: 'Élevé', color: '#f97316', bgColor: '#ffedd5' };
  if (score >= 40) return { label: 'Moyen', color: '#eab308', bgColor: '#fef9c3' };
  return { label: 'Faible', color: '#22c55e', bgColor: '#dcfce7' };
};

// LOGIQUE RÉALISTE TOP PAR SEGMENT
// PME : 90-100% = TOP
// Salariés : 65-80% = TOP
// Indépendants : 70-85% = TOP
export const isClientTopTier = (score: number, client: Client): boolean => {
  if (client.type === 'Entreprise') {
    // PME/Corporate : Seuil élevé requis
    return score >= 90;
  } else if (client.segment === 'Salariés') {
    // Salariés : Seuil plus bas (risque + valeur différente)
    return score >= 65 && score <= 80;
  } else if (client.segment === 'Indépendants') {
    // Indépendants : Seuil intermédiaire
    return score >= 70 && score <= 85;
  }
  
  return false;
};

// Déterminer la typologie client
export const getClientTypologie = (client: Client): 'PME' | 'Corporate' | 'Institutionnel' => {
  if (client.type === 'Entreprise') {
    // Si déjà définie
    if (client.typologie) return client.typologie;
    
    // Sinon, basé sur l'encours
    if (client.encoursCreditFCFA > 500000000) return 'Corporate';
    if (client.encoursCreditFCFA > 100000000) return 'Corporate';
    return 'PME';
  }
  
  // Pour les individus, basé sur la valeur
  const valeurClient = client.revenuMensuelFCFA * 12 + client.encoursCreditFCFA * 0.1;
  if (valeurClient > 100000000) return 'Corporate'; // Client à très forte valeur
  return 'PME'; // Client standard
};

// CORRECTION LOGIQUE MÉTIER - Facteurs positifs/négatifs
export const generateFacteurs = (client: Client): { 
  facteursPositifs: string[]; 
  facteursNegatifs: string[];
  risquesFinanciers: string[];
} => {
  const positifs: string[] = [];
  const negatifs: string[] = [];
  const risques: string[] = [];

  // POINTS FORTS (régularité, fidélité, croissance)
  if (client.ancienneteAnnees > 10) positifs.push(`Ancienneté exceptionnelle (${client.ancienneteAnnees} ans)`);
  else if (client.ancienneteAnnees > 5) positifs.push(`Ancienneté solide (${client.ancienneteAnnees} ans)`);
  
  if (client.nombreTransactionsMois > 20) positifs.push('Activité digitale très élevée');
  else if (client.nombreTransactionsMois > 10) positifs.push('Utilisation régulière des canaux digitaux');
  
  if (client.fluxEntrantsEvolutionPct > 20) positifs.push('Croissance forte des flux (+20%)');
  else if (client.fluxEntrantsEvolutionPct > 10) positifs.push('Épargne en croissance');
  
  if (client.revenuMensuelFCFA > 5000000) positifs.push('Revenus très élevés');
  else if (client.revenuMensuelFCFA > 2000000) positifs.push('Revenus élevés et stables');
  
  if (client.derniereTransactionJours < 7) positifs.push('Client actif (transaction récente)');

  // POINTS FAIBLES (comportement à risque)
  if (client.derniereTransactionJours > 90) negatifs.push(`Inactivité sévère (${client.derniereTransactionJours} jours)`);
  else if (client.derniereTransactionJours > 60) negatifs.push(`Inactivité prolongée (${client.derniereTransactionJours} jours)`);
  
  if (client.fluxEntrantsEvolutionPct < -30) negatifs.push('Baisse critique des revenus (-30%)');
  else if (client.fluxEntrantsEvolutionPct < -15) negatifs.push('Baisse significative des flux');
  
  if (client.ancienneteAnnees < 2) negatifs.push('Client récent (<2 ans) - fidélité non établie');
  
  if (client.nombreTransactionsMois < 3) negatifs.push('Très faible utilisation des services');

  // RISQUES FINANCIERS (exposition, dépendance)
  // CORRECTION STRICTE : Encours élevé = RISQUE, jamais point fort
  if (client.encoursCreditFCFA > 500000000) {
    risques.push(`Exposition financière critique (${formatFCFA(client.encoursCreditFCFA)})`);
  } else if (client.encoursCreditFCFA > 100000000) {
    risques.push(`Exposition financière importante (${formatFCFA(client.encoursCreditFCFA)})`);
  } else if (client.encoursCreditFCFA > 50000000) {
    risques.push(`Encours à surveiller (${formatFCFA(client.encoursCreditFCFA)})`);
  }
  
  // Ratio endettement
  const ratioEndettement = client.encoursCreditFCFA / (client.revenuMensuelFCFA * 12);
  if (ratioEndettement > 3) {
    risques.push('Taux d\'endettement très élevé (>3x revenus annuels)');
  } else if (ratioEndettement > 2) {
    risques.push('Taux d\'endettement élevé (>2x revenus annuels)');
  }

  // Fallback si aucun facteur
  if (positifs.length === 0) positifs.push('Aucun point fort majeur identifié');
  if (negatifs.length === 0) negatifs.push('Aucun point faible comportemental détecté');

  return {
    facteursPositifs: positifs,
    facteursNegatifs: negatifs,
    risquesFinanciers: risques
  };
};

// Générer timeline historique sur 12 mois
export const generateTimeline = (client: Client) => {
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  const timeline = [];
  
  for (let i = 0; i < 12; i++) {
    const variance = (Math.random() - 0.5) * 20;
    timeline.push({
      mois: months[i],
      scoreDormance: Math.max(0, Math.min(100, client.scoreDormance + variance)),
      scoreChurn: Math.max(0, Math.min(100, client.scoreChurn + variance)),
      action: i % 4 === 0 ? ['SMS envoyé', 'Appel gestionnaire', 'Offre promo', null][Math.floor(Math.random() * 4)] : null
    });
  }
  
  return timeline;
};

// Générer logs d'actions pour l'historique
export const generateActionLogs = (clients: Client[]): ActionLog[] => {
  const actionsAvecTypes: Array<{ action: string; type: ActionLog['typeAction']; detail: string }> = [
    { action: 'Analyse du comportement client', type: 'Analyse', detail: 'Analyse prédictive de churn effectuée' },
    { action: 'Analyse des flux', type: 'Analyse', detail: 'Audit des transactions et flux entrants' },
    { action: 'Campagne SMS promotionnelle', type: 'SMS', detail: 'SMS envoyé avec offre spéciale' },
    { action: 'SMS de réactivation', type: 'SMS', detail: 'SMS envoyé pour réveiller compte dormant' },
    { action: 'Appel de courtoisie', type: 'Appel Client', detail: 'Appel téléphonique de suivi client' },
    { action: 'Appel de rétention', type: 'Appel Client', detail: 'Appel pour prévenir le départ du client' },
    { action: 'Email personnalisé', type: 'Email', detail: 'Email avec recommandations personnalisées' },
    { action: 'Newsletter mensuelle', type: 'Email', detail: 'Email d\'information sur les nouveautés' },
    { action: 'Visite en agence', type: 'Visite', detail: 'Rendez-vous client en agence' },
    { action: 'Visite terrain', type: 'Visite', detail: 'Déplacement chez le client (entreprise)' },
    { action: 'Offre commerciale ciblée', type: 'Action Marketing', detail: 'Proposition d\'offre adaptée au profil' },
    { action: 'Programme de fidélité', type: 'Action Marketing', detail: 'Inscription au programme de fidélité' }
  ];

  const utilisateurs = [
    'Marie Kamga',
    'Jean Ndongo',
    'Paul Fotso',
    'Christine Mballa',
    'David Atangana',
    'Sophie Feudjio'
  ];

  const logs: ActionLog[] = [];
  const sampleClients = clients.slice(0, 100); // Prendre 100 clients aléatoires

  for (let i = 0; i < 150; i++) {
    const client = sampleClients[Math.floor(Math.random() * sampleClients.length)];
    const actionObj = actionsAvecTypes[Math.floor(Math.random() * actionsAvecTypes.length)];
    const utilisateur = utilisateurs[Math.floor(Math.random() * utilisateurs.length)];
    
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 90));
    date.setHours(Math.floor(Math.random() * 24));
    date.setMinutes(Math.floor(Math.random() * 60));

    const aImpact = Math.random() > 0.3; // 70% des actions ont un impact mesuré

    logs.push({
      id: `LOG-${String(i + 1).padStart(6, '0')}`,
      dateHeure: date,
      utilisateur: utilisateur,
      typeAction: actionObj.type,
      detail: actionObj.detail,
      clientId: client.id,
      clientNom: client.type === 'Entreprise' ? client.nom : `${client.prenom} ${client.nom}`,
      impactMesure: aImpact ? (Math.random() > 0.5 ? 'Churn -3%' : 'Réactivé') : undefined
    });
  }

  return logs.sort((a, b) => b.dateHeure.getTime() - a.dateHeure.getTime());
};

// Générer 30 000 clients réalistes
export const generateClients = (count: number = 30000): Client[] => {
  const clients: Client[] = [];
  
  for (let i = 0; i < count; i++) {
    const isEntreprise = Math.random() > 0.7;
    
    if (isEntreprise) {
      // Entreprise
      const isCorporate = Math.random() > 0.6; // 40% Corporate/Institutionnel, 60% PME
      const entreprise = isCorporate 
        ? entreprises.grandesEntreprises[Math.floor(Math.random() * entreprises.grandesEntreprises.length)]
        : entreprises.pme[Math.floor(Math.random() * entreprises.pme.length)];
      
      // LIMITE RÉALISTE : Max 600M pour Corporate (au lieu de 1.5Md)
      const encours = isCorporate
        ? Math.floor(Math.random() * 500000000) + 100000000  // 100M à 600M
        : Math.floor(Math.random() * 150000000) + 5000000;    // 5M à 155M
      
      const ca = isCorporate
        ? Math.floor(Math.random() * 50000000) + 5000000
        : Math.floor(Math.random() * 10000000) + 500000;
      
      clients.push({
        id: `ENT-${String(i + 1).padStart(6, '0')}`,
        nom: entreprise.nom,
        type: 'Entreprise',
        ville: villes[Math.floor(Math.random() * villes.length)],
        agence: agences[Math.floor(Math.random() * agences.length)],
        segment: 'Entreprises',
        secteurActivite: entreprise.secteur,
        encoursCreditFCFA: encours,
        scoreDormance: Math.floor(Math.random() * 100),
        scoreChurn: Math.floor(Math.random() * 100),
        ancienneteAnnees: Math.floor(Math.random() * 20) + 1,
        derniereTransactionJours: Math.floor(Math.random() * 180),
        fluxEntrantsEvolutionPct: Math.floor(Math.random() * 100) - 40,
        revenuMensuelFCFA: ca,
        nombreTransactionsMois: Math.floor(Math.random() * 50),
        typologie: entreprise.typologie
      });
    } else {
      // Individu
      const isSalarie = Math.random() > 0.4;
      const prenom = prenoms[Math.floor(Math.random() * prenoms.length)];
      const nom = patronymes[Math.floor(Math.random() * patronymes.length)];
      
      const revenu = isSalarie
        ? Math.floor(Math.random() * 3000000) + 150000
        : Math.floor(Math.random() * 5000000) + 100000;
      
      clients.push({
        id: `CLI-${String(i + 1).padStart(6, '0')}`,
        nom: nom,
        prenom: prenom,
        type: 'Individu',
        ville: villes[Math.floor(Math.random() * villes.length)],
        agence: agences[Math.floor(Math.random() * agences.length)],
        segment: isSalarie ? 'Salariés' : 'Indépendants',
        employeur: isSalarie ? employeurs[Math.floor(Math.random() * employeurs.length)] : undefined,
        secteurActivite: !isSalarie ? secteursActivite[Math.floor(Math.random() * secteursActivite.length)] : undefined,
        encoursCreditFCFA: Math.floor(Math.random() * 50000000),
        scoreDormance: Math.floor(Math.random() * 100),
        scoreChurn: Math.floor(Math.random() * 100),
        ancienneteAnnees: Math.floor(Math.random() * 25) + 1,
        derniereTransactionJours: Math.floor(Math.random() * 200),
        fluxEntrantsEvolutionPct: Math.floor(Math.random() * 80) - 30,
        revenuMensuelFCFA: revenu,
        nombreTransactionsMois: Math.floor(Math.random() * 40)
      });
    }
  }
  
  return clients;
};

export const clients = generateClients();

export const actionLogs = generateActionLogs(clients);