import { useState, useMemo } from 'react';
import { Clock, TrendingDown, TrendingUp, Search, Filter, ChevronDown, Activity, CheckCircle, XCircle, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Client, formatFCFA } from '../data/clientsData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface HistoriqueActionsProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

type FilterAgence = 'toutes' | string;
type FilterSegment = 'tous' | 'Salariés' | 'Indépendants' | 'Entreprises';
type FilterRisque = 'tous' | 'churn' | 'dormance';

// Génération de l'historique des scores avec actions
function generateScoreHistory(client: Client) {
  const baseScoreChurn = client.scoreChurn;
  const baseScoreDormance = client.scoreDormance;
  
  // Nombre d'actions varié (0 à 6) avec distribution réaliste
  const rand = Math.random();
  let numberOfActions = 0;
  if (rand < 0.25) numberOfActions = 0; // 25% sans actions
  else if (rand < 0.45) numberOfActions = 1; // 20% avec 1 action
  else if (rand < 0.65) numberOfActions = 2; // 20% avec 2 actions
  else if (rand < 0.80) numberOfActions = 3; // 15% avec 3 actions
  else if (rand < 0.90) numberOfActions = 4; // 10% avec 4 actions
  else if (rand < 0.96) numberOfActions = 5; // 6% avec 5 actions
  else numberOfActions = 6; // 4% avec 6 actions
  
  const history: Array<{
    date: string;
    scoreChurn: number;
    scoreDormance: number;
    action?: {
      type: 'churn' | 'dormance';
      label: string;
      description: string;
    };
  }> = [];
  
  // Générer l'historique sur les 6 derniers mois
  const dates = [
    { month: 'Août 2025', day: '05' },
    { month: 'Sept 2025', day: '12' },
    { month: 'Oct 2025', day: '08' },
    { month: 'Nov 2025', day: '15' },
    { month: 'Déc 2025', day: '10' },
    { month: 'Jan 2026', day: '06' }
  ];
  
  // Déterminer les indices où placer les actions de manière aléatoire
  const actionIndices: number[] = [];
  if (numberOfActions > 0) {
    const availableIndices = [0, 1, 2, 3, 4, 5];
    for (let i = 0; i < numberOfActions && i < availableIndices.length; i++) {
      const randomIdx = Math.floor(Math.random() * availableIndices.length);
      actionIndices.push(availableIndices[randomIdx]);
      availableIndices.splice(randomIdx, 1);
    }
    actionIndices.sort((a, b) => a - b);
  }
  
  let currentChurn = Math.max(20, baseScoreChurn - 35 + Math.random() * 20);
  let currentDormance = Math.max(15, baseScoreDormance - 30 + Math.random() * 15);
  
  dates.forEach((date, idx) => {
    // Variation naturelle
    const naturalChurnVariation = (Math.random() - 0.4) * 8;
    const naturalDormanceVariation = (Math.random() - 0.4) * 6;
    
    currentChurn = Math.max(0, Math.min(100, currentChurn + naturalChurnVariation));
    currentDormance = Math.max(0, Math.min(100, currentDormance + naturalDormanceVariation));
    
    const entry: any = {
      date: `${date.day} ${date.month}`,
      scoreChurn: Math.round(currentChurn),
      scoreDormance: Math.round(currentDormance)
    };
    
    // Ajouter une action si cet indice est dans la liste
    if (actionIndices.includes(idx)) {
      const isChurnAction = currentChurn > currentDormance || Math.random() > 0.5;
      
      if (isChurnAction) {
        const actions = [
          { label: 'Réduction frais 10%', description: 'Réduction tarifaire ciblée pour rétention' },
          { label: 'Appel conseiller', description: 'Entretien personnalisé avec conseiller senior' },
          { label: 'Offre exclusive', description: 'Proposition produit adapté au profil' },
          { label: 'SMS bonus 5k FCFA', description: 'Incitation monétaire pour engagement' },
          { label: 'Email personnalisé', description: 'Communication ciblée avec offre spéciale' },
          { label: 'Visite agence gratuite', description: 'Rendez-vous privilégié avec expert' }
        ];
        const action = actions[Math.floor(Math.random() * actions.length)];
        entry.action = {
          type: 'churn' as const,
          label: action.label,
          description: action.description
        };
        
        // Impact de l'action sur le score suivant
        currentChurn = Math.max(0, currentChurn - (12 + Math.random() * 8));
      } else {
        const actions = [
          { label: 'SMS Cashback 10k', description: 'Bonus transactionnel pour réactivation' },
          { label: 'Push App mobile', description: 'Notification personnalisée' },
          { label: 'Visite commerciale', description: 'Rendez-vous physique pour grandes entreprises' },
          { label: 'Réduction frais 15%', description: 'Offre tarifaire attractive' },
          { label: 'Offre crédit rapide', description: 'Proposition de prêt simplifié' },
          { label: 'Cadeau fidélité', description: 'Avantage exclusif client premium' }
        ];
        const action = actions[Math.floor(Math.random() * actions.length)];
        entry.action = {
          type: 'dormance' as const,
          label: action.label,
          description: action.description
        };
        
        // Impact de l'action sur le score suivant
        currentDormance = Math.max(0, currentDormance - (10 + Math.random() * 6));
      }
    }
    
    history.push(entry);
  });
  
  return {
    history,
    hasActions: numberOfActions > 0,
    numberOfActions,
    currentChurn: history[history.length - 1].scoreChurn,
    currentDormance: history[history.length - 1].scoreDormance,
    evolutionChurn: history[history.length - 1].scoreChurn - history[0].scoreChurn,
    evolutionDormance: history[history.length - 1].scoreDormance - history[0].scoreDormance
  };
}

export function HistoriqueActions({ clients, onSelectClient }: HistoriqueActionsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAgence, setFilterAgence] = useState<FilterAgence>('toutes');
  const [filterSegment, setFilterSegment] = useState<FilterSegment>('tous');
  const [filterRisque, setFilterRisque] = useState<FilterRisque>('tous');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;
  
  // Générer l'historique pour tous les clients
  const clientsWithHistory = useMemo(() => {
    return clients.map(client => ({
      ...client,
      scoreHistory: generateScoreHistory(client)
    }));
  }, [clients]);
  
  // Liste unique des agences
  const agences = useMemo(() => {
    return Array.from(new Set(clients.map(c => c.agence))).sort();
  }, [clients]);
  
  // Filtrage
  const filteredClients = useMemo(() => {
    return clientsWithHistory.filter(client => {
      // Recherche
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const nomComplet = client.type === 'Entreprise' 
          ? client.nom.toLowerCase()
          : `${client.prenom} ${client.nom}`.toLowerCase();
        if (!nomComplet.includes(searchLower)) return false;
      }
      
      // Agence
      if (filterAgence !== 'toutes' && client.agence !== filterAgence) return false;
      
      // Segment
      if (filterSegment !== 'tous') {
        if (filterSegment === 'Entreprises' && client.type !== 'Entreprise') return false;
        if (filterSegment !== 'Entreprises' && client.segment !== filterSegment) return false;
      }
      
      // Risque
      if (filterRisque === 'churn' && client.scoreChurn < 60) return false;
      if (filterRisque === 'dormance' && client.scoreDormance < 60) return false;
      
      return true;
    }).sort((a, b) => {
      // Tri : d'abord ceux avec actions, puis par score décroissant
      if (a.scoreHistory.hasActions && !b.scoreHistory.hasActions) return -1;
      if (!a.scoreHistory.hasActions && b.scoreHistory.hasActions) return 1;
      return Math.max(b.scoreChurn, b.scoreDormance) - Math.max(a.scoreChurn, a.scoreDormance);
    });
  }, [clientsWithHistory, searchTerm, filterAgence, filterSegment, filterRisque]);
  
  // Calculer les statistiques de pagination
  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredClients.length);
  const currentClients = filteredClients.slice(startIndex, endIndex);
  
  const selectedClientHistory = selectedClient 
    ? clientsWithHistory.find(c => c.id === selectedClient.id)
    : null;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Clock className="w-8 h-8" style={{ color: '#cca026' }} />
          <h1 style={{ color: '#201b54' }}>Historique Actions E³W - Évolution Scores Clients</h1>
        </div>
        <p className="text-gray-500">
          Analyse temporelle des actions marketing et leur impact sur les scores churn et dormance
        </p>
      </div>
      
      {/* Barre de recherche et filtres */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-4">
          {/* Recherche */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un client (nom, entreprise...)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cca026] focus:border-transparent"
            />
          </div>
          
          {/* Bouton filtres */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Filter className="w-5 h-5" />
            <span>Filtres avancés</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          
          {/* Résultats */}
          <div className="text-sm text-gray-600">
            <strong>{filteredClients.length}</strong> client{filteredClients.length > 1 ? 's' : ''}
          </div>
        </div>
        
        {/* Filtres déroulants */}
        {showFilters && (
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            {/* Agence */}
            <div>
              <label className="block text-xs text-gray-500 mb-2 uppercase tracking-wide">Agence</label>
              <select
                value={filterAgence}
                onChange={(e) => setFilterAgence(e.target.value as FilterAgence)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cca026]"
              >
                <option value="toutes">Toutes les agences</option>
                {agences.map(agence => (
                  <option key={agence} value={agence}>{agence}</option>
                ))}
              </select>
            </div>
            
            {/* Segment */}
            <div>
              <label className="block text-xs text-gray-500 mb-2 uppercase tracking-wide">Segment</label>
              <select
                value={filterSegment}
                onChange={(e) => setFilterSegment(e.target.value as FilterSegment)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cca026]"
              >
                <option value="tous">Tous les segments</option>
                <option value="Salariés">Salariés</option>
                <option value="Indépendants">Indépendants</option>
                <option value="Entreprises">Entreprises</option>
              </select>
            </div>
            
            {/* Risque */}
            <div>
              <label className="block text-xs text-gray-500 mb-2 uppercase tracking-wide">Niveau de risque</label>
              <select
                value={filterRisque}
                onChange={(e) => setFilterRisque(e.target.value as FilterRisque)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#cca026]"
              >
                <option value="tous">Tous niveaux</option>
                <option value="churn">Risque churn élevé (&gt;60%)</option>
                <option value="dormance">Risque dormance élevé (&gt;60%)</option>
              </select>
            </div>
          </div>
        )}
      </div>
      
      {/* Liste des clients */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Client</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Agence</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Churn</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Dormance</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Évolution</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Actions Reçues</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Détails</th>
              </tr>
            </thead>
            <tbody>
              {currentClients.length > 0 ? currentClients.map((client, idx) => (
                <tr
                  key={client.id}
                  className={`border-b border-gray-100 ${
                    selectedClient?.id === client.id ? 'bg-yellow-50' :
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                  }`}
                >
                  <td className="py-3 px-4">
                    <p className="text-sm">
                      {client.type === 'Entreprise' ? client.nom : `${client.prenom} ${client.nom}`}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded ${
                      client.type === 'Entreprise' ? 'bg-purple-100 text-purple-700' :
                      client.segment === 'Salariés' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {client.type === 'Entreprise' ? 'Entreprise' : client.segment.slice(0, -1)}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center text-xs text-gray-600">
                    {client.agence}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-sm px-3 py-1 rounded bg-red-100 text-red-700">
                      {client.scoreHistory.currentChurn}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-sm px-3 py-1 rounded bg-orange-100 text-orange-700">
                      {client.scoreHistory.currentDormance}%
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col items-center gap-1">
                      {client.scoreHistory.evolutionChurn !== 0 && (
                        <div className="flex items-center gap-1">
                          {client.scoreHistory.evolutionChurn > 0 ? (
                            <TrendingUp className="w-4 h-4 text-red-600" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-green-600" />
                          )}
                          <span className={`text-xs ${
                            client.scoreHistory.evolutionChurn > 0 ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {client.scoreHistory.evolutionChurn > 0 ? '+' : ''}{client.scoreHistory.evolutionChurn}% C
                          </span>
                        </div>
                      )}
                      {client.scoreHistory.evolutionDormance !== 0 && (
                        <div className="flex items-center gap-1">
                          {client.scoreHistory.evolutionDormance > 0 ? (
                            <TrendingUp className="w-4 h-4 text-orange-600" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-green-600" />
                          )}
                          <span className={`text-xs ${
                            client.scoreHistory.evolutionDormance > 0 ? 'text-orange-600' : 'text-green-600'
                          }`}>
                            {client.scoreHistory.evolutionDormance > 0 ? '+' : ''}{client.scoreHistory.evolutionDormance}% D
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-center">
                    {client.scoreHistory.hasActions ? (
                      <div className="flex items-center justify-center gap-1">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-xs text-green-700">
                          {client.scoreHistory.history.filter(h => h.action).length} action{client.scoreHistory.history.filter(h => h.action).length > 1 ? 's' : ''}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-center gap-1">
                        <XCircle className="w-4 h-4 text-gray-400" />
                        <span className="text-xs text-gray-500">Aucune</span>
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => setSelectedClient(selectedClient?.id === client.id ? null : client)}
                      className="px-3 py-1 rounded-lg bg-[#cca026] hover:bg-[#b89022] transition-colors text-white text-xs"
                    >
                      Voir timeline
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500">
                    Aucun client trouvé avec ces critères
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {filteredClients.length > itemsPerPage && (
          <div className="flex items-center justify-between gap-4 px-6 py-4 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              Affichage de {startIndex + 1} à {endIndex} sur {filteredClients.length} clients
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  currentPage === 1 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white border border-gray-300 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Précédent</span>
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNumber = idx + 1;
                  // Afficher uniquement les pages autour de la page courante
                  if (
                    pageNumber === 1 ||
                    pageNumber === totalPages ||
                    Math.abs(pageNumber - currentPage) <= 1
                  ) {
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
                        className={`w-10 h-10 rounded-lg transition-colors ${
                          currentPage === pageNumber
                            ? 'bg-[#cca026] text-white'
                            : 'bg-white border border-gray-300 hover:bg-gray-50 text-gray-700'
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  } else if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                    return <span key={pageNumber} className="text-gray-400 px-2">...</span>;
                  }
                  return null;
                })}
              </div>
              
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  currentPage === totalPages
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-white border border-gray-300 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <span>Suivant</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      
      {/* Modale Timeline détaillée du client sélectionné */}
      {selectedClient && selectedClientHistory && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedClient(null)}>
          <div 
            className="bg-white rounded-2xl max-w-7xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-gradient-to-r from-[#201b54] to-[#2d2768] text-white px-6 py-4 rounded-t-2xl flex items-center justify-between z-10">
              <div>
                <h2 className="text-2xl mb-1">
                  Timeline - {selectedClient.type === 'Entreprise' ? selectedClient.nom : `${selectedClient.prenom} ${selectedClient.nom}`}
                </h2>
                <p className="text-sm text-white/80">
                  Évolution des scores et impact des actions marketing sur 6 mois
                </p>
              </div>
              <button
                onClick={() => setSelectedClient(null)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Graphique d'évolution */}
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-6 border border-gray-200">
                <h3 className="mb-4 text-xl" style={{ color: '#201b54' }}>📊 Évolution des Scores</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={selectedClientHistory.scoreHistory.history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="date" 
                      tick={{ fontSize: 11, fill: '#6b7280' }}
                      angle={-15}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis 
                      tick={{ fontSize: 12, fill: '#6b7280' }}
                      domain={[0, 100]}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white', 
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px'
                      }}
                      formatter={(value: any, name: string) => {
                        if (name === 'scoreChurn') return [`${value}%`, 'Score Churn'];
                        if (name === 'scoreDormance') return [`${value}%`, 'Score Dormance'];
                        return [value, name];
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="scoreChurn" 
                      stroke="#dc2626" 
                      strokeWidth={3}
                      name="Score Churn"
                      dot={{ fill: '#dc2626', r: 5 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="scoreDormance" 
                      stroke="#f97316" 
                      strokeWidth={3}
                      name="Score Dormance"
                      dot={{ fill: '#f97316', r: 5 }}
                    />
                    <ReferenceLine y={70} stroke="#fbbf24" strokeDasharray="5 5" label={{ value: 'Seuil risque élevé', position: 'right', fontSize: 10 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              
              {/* Synthèse en haut */}
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border-2" style={{ borderColor: '#cca026' }}>
                <h3 className="mb-4 text-xl" style={{ color: '#201b54' }}>📈 Synthèse Globale (6 mois)</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Évolution Churn</p>
                    <div className="flex items-center gap-2">
                      {selectedClientHistory.scoreHistory.evolutionChurn > 0 ? (
                        <TrendingUp className="w-6 h-6 text-red-600" />
                      ) : selectedClientHistory.scoreHistory.evolutionChurn < 0 ? (
                        <TrendingDown className="w-6 h-6 text-green-600" />
                      ) : (
                        <Activity className="w-6 h-6 text-gray-400" />
                      )}
                      <span className={`text-3xl ${
                        selectedClientHistory.scoreHistory.evolutionChurn > 0 ? 'text-red-700' : 
                        selectedClientHistory.scoreHistory.evolutionChurn < 0 ? 'text-green-700' : 'text-gray-600'
                      }`}>
                        {selectedClientHistory.scoreHistory.evolutionChurn > 0 ? '+' : ''}{selectedClientHistory.scoreHistory.evolutionChurn}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">
                      {selectedClientHistory.scoreHistory.evolutionChurn > 0 ? '🔴 Dégradation' : 
                       selectedClientHistory.scoreHistory.evolutionChurn < 0 ? '🟢 Amélioration' : '⚪ Stable'}
                    </p>
                  </div>
                  
                  <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Évolution Dormance</p>
                    <div className="flex items-center gap-2">
                      {selectedClientHistory.scoreHistory.evolutionDormance > 0 ? (
                        <TrendingUp className="w-6 h-6 text-orange-600" />
                      ) : selectedClientHistory.scoreHistory.evolutionDormance < 0 ? (
                        <TrendingDown className="w-6 h-6 text-green-600" />
                      ) : (
                        <Activity className="w-6 h-6 text-gray-400" />
                      )}
                      <span className={`text-3xl ${
                        selectedClientHistory.scoreHistory.evolutionDormance > 0 ? 'text-orange-700' : 
                        selectedClientHistory.scoreHistory.evolutionDormance < 0 ? 'text-green-700' : 'text-gray-600'
                      }`}>
                        {selectedClientHistory.scoreHistory.evolutionDormance > 0 ? '+' : ''}{selectedClientHistory.scoreHistory.evolutionDormance}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">
                      {selectedClientHistory.scoreHistory.evolutionDormance > 0 ? '🟠 Dégradation' : 
                       selectedClientHistory.scoreHistory.evolutionDormance < 0 ? '🟢 Amélioration' : '⚪ Stable'}
                    </p>
                  </div>
                  
                  <div className="p-4 bg-white rounded-xl border border-gray-200 shadow-sm">
                    <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Actions E³W Appliquées</p>
                    <div className="flex items-center gap-2">
                      <Activity className="w-6 h-6" style={{ color: '#cca026' }} />
                      <span className="text-3xl" style={{ color: '#cca026' }}>
                        {selectedClientHistory.scoreHistory.history.filter(h => h.action).length}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">
                      {selectedClientHistory.scoreHistory.history.filter(h => h.action).length === 0 ? '⚪ Aucune action' : 
                       selectedClientHistory.scoreHistory.history.filter(h => h.action).length <= 2 ? '🟡 Peu d\'actions' : '🟢 Actions multiples'}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Timeline chronologique */}
              <div>
                <h3 className="mb-4 text-xl" style={{ color: '#201b54' }}>🕐 Chronologie Détaillée</h3>
                <div className="space-y-3">
                  {selectedClientHistory.scoreHistory.history.map((entry, idx) => {
                    const prevEntry = idx > 0 ? selectedClientHistory.scoreHistory.history[idx - 1] : null;
                    const churnDiff = prevEntry ? entry.scoreChurn - prevEntry.scoreChurn : 0;
                    const dormanceDiff = prevEntry ? entry.scoreDormance - prevEntry.scoreDormance : 0;
                    
                    return (
                      <div 
                        key={idx}
                        className={`bg-white rounded-xl p-4 border-2 transition-all hover:shadow-md ${
                          entry.action ? 'border-[#cca026]' : 'border-gray-200'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          {/* Date */}
                          <div className="flex-shrink-0 w-28">
                            <p className="text-xs text-gray-500 uppercase tracking-wide">Analyse du</p>
                            <p className="text-sm" style={{ color: '#201b54' }}>{entry.date}</p>
                          </div>
                          
                          {/* Scores */}
                          <div className="flex-1 grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Score Churn</p>
                              <div className="flex items-center gap-2">
                                <span className="text-2xl text-red-700">{entry.scoreChurn}%</span>
                                {idx > 0 && churnDiff !== 0 && (
                                  <div className="flex items-center gap-1">
                                    {churnDiff > 0 ? (
                                      <TrendingUp className="w-4 h-4 text-red-600" />
                                    ) : (
                                      <TrendingDown className="w-4 h-4 text-green-600" />
                                    )}
                                    <span className={`text-xs ${churnDiff > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                      {churnDiff > 0 ? '+' : ''}{churnDiff}%
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div>
                              <p className="text-xs text-gray-500 mb-1 uppercase tracking-wide">Score Dormance</p>
                              <div className="flex items-center gap-2">
                                <span className="text-2xl text-orange-700">{entry.scoreDormance}%</span>
                                {idx > 0 && dormanceDiff !== 0 && (
                                  <div className="flex items-center gap-1">
                                    {dormanceDiff > 0 ? (
                                      <TrendingUp className="w-4 h-4 text-orange-600" />
                                    ) : (
                                      <TrendingDown className="w-4 h-4 text-green-600" />
                                    )}
                                    <span className={`text-xs ${dormanceDiff > 0 ? 'text-orange-600' : 'text-green-600'}`}>
                                      {dormanceDiff > 0 ? '+' : ''}{dormanceDiff}%
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          {/* Action */}
                          <div className="flex-shrink-0 w-72">
                            {entry.action ? (
                              <div className={`p-3 rounded-lg ${
                                entry.action.type === 'churn' ? 'bg-red-50 border-2 border-red-200' : 'bg-orange-50 border-2 border-orange-200'
                              }`}>
                                <div className="flex items-center gap-2 mb-1">
                                  <Activity className={`w-4 h-4 ${entry.action.type === 'churn' ? 'text-red-600' : 'text-orange-600'}`} />
                                  <p className="text-xs uppercase tracking-wide" style={{ color: entry.action.type === 'churn' ? '#dc2626' : '#f97316' }}>
                                    ✅ Action {entry.action.type}
                                  </p>
                                </div>
                                <p className="text-sm mb-1" style={{ color: '#201b54' }}>{entry.action.label}</p>
                                <p className="text-xs text-gray-600">{entry.action.description}</p>
                              </div>
                            ) : (
                              <div className="p-3 rounded-lg bg-gray-50 border border-gray-200">
                                <p className="text-xs text-gray-500">⚪ Aucune action appliquée</p>
                                <p className="text-xs text-gray-400 mt-1">Évolution naturelle du score</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
