import { TrendingDown, AlertTriangle, DollarSign, MapPin, Brain, Target, Filter, Eye } from 'lucide-react';
import { Client, formatFCFA, formatNumber, calculatePriorityScore, getPriorityBadge } from '../data/clientsData';
import { useTimeHorizon } from '../context/TimeHorizonContext';
import { useAnalysis } from '../context/AnalysisContext';
import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ProfilClient360 } from './ProfilClient360';

interface DashboardUnifieProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
  onLaunchCampaign: () => void;
}

type FilterType = 'tous' | 'entreprises' | 'salaries' | 'independants';

export function DashboardUnifie({ clients, onSelectClient, onLaunchCampaign }: DashboardUnifieProps) {
  const { horizon } = useTimeHorizon();
  const { currentAnalysis } = useAnalysis();
  const [hoveredVille, setHoveredVille] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<FilterType>('tous');
  const [selectedClientForDetail, setSelectedClientForDetail] = useState<Client | null>(null);

  const facteurHorizon = horizon / 30;

  // KPIs Globaux ajustés par horizon - FORMATAGE COMPACT
  const tauxChurnGlobal = ((clients.filter(c => c.scoreChurn > 70).length / clients.length) * 100 * facteurHorizon).toFixed(1);
  const tauxDormanceGlobal = ((clients.filter(c => c.scoreDormance > 70).length / clients.length) * 100 * facteurHorizon).toFixed(1);
  const montantRisqueTotal = clients
    .filter(c => c.scoreChurn > 70 || c.scoreDormance > 70)
    .reduce((sum, c) => sum + c.encoursCreditFCFA, 0) * facteurHorizon;

  // Données par ville RÉALISTES - Douala/Yaoundé dominent (80% du volume)
  const villesDataComplete = useMemo(() => {
    // Simulation de vraies inégalités économiques
    const villeStats = {
      'Douala': { 
        clients: Math.floor(clients.length * 0.40), // 40% à Douala
        tauxRisqueBase: 48 // Taux de risque élevé (activité commerciale intense)
      },
      'Yaoundé': { 
        clients: Math.floor(clients.length * 0.35), // 35% à Yaoundé
        tauxRisqueBase: 42 // Taux de risque moyen-élevé (administration)
      },
      'Bafoussam': { 
        clients: Math.floor(clients.length * 0.08), // 8%
        tauxRisqueBase: 28 // Taux plus faible (région agricole stable)
      },
      'Garoua': { 
        clients: Math.floor(clients.length * 0.05), // 5%
        tauxRisqueBase: 35 // Taux moyen (zone frontalière)
      },
      'Kribi': { 
        clients: Math.floor(clients.length * 0.04), // 4%
        tauxRisqueBase: 22 // Faible (tourisme saisonnier géré)
      },
      'Autres': { 
        clients: Math.floor(clients.length * 0.08), // 8% (toutes les autres villes)
        tauxRisqueBase: 18 // Très faible (petits centres)
      }
    };

    const villesArray = Object.entries(villeStats).map(([ville, data]) => {
      const risqueEleve = Math.floor(data.clients * (data.tauxRisqueBase / 100) * 0.65);
      const risqueMoyen = Math.floor(data.clients * (data.tauxRisqueBase / 100) * 0.35);
      const sain = data.clients - risqueEleve - risqueMoyen;

      return {
        ville,
        clients: data.clients,
        tauxRisque: data.tauxRisqueBase,
        // Pourcentages pour barres empilées 100%
        'Risque Élevé': ((risqueEleve / data.clients) * 100).toFixed(1),
        'Risque Moyen': ((risqueMoyen / data.clients) * 100).toFixed(1),
        'Sain': ((sain / data.clients) * 100).toFixed(1)
      };
    });

    // Trier par taux de risque décroissant
    return villesArray.sort((a, b) => b.tauxRisque - a.tauxRisque);
  }, [clients]);

  // TOP 10 ÉPURÉ - Juste une liste d'alerte
  const getFilteredTop10 = () => {
    let filtered = clients;

    switch (filterType) {
      case 'entreprises':
        filtered = clients.filter(c => c.type === 'Entreprise');
        break;
      case 'salaries':
        filtered = clients.filter(c => c.segment === 'Salariés');
        break;
      case 'independants':
        filtered = clients.filter(c => c.segment === 'Indépendants');
        break;
    }

    // Trier par score de priorité (Risque × Valeur)
    return filtered
      .map(c => ({
        ...c,
        priorityScore: calculatePriorityScore(c)
      }))
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, 10);
  };

  const top10Clients = getFilteredTop10();

  // Synthèse E³W
  const agenceMaxRisque = villesDataComplete[0];
  const segmentMaxRisque = clients.filter(c => c.scoreChurn > 70)
    .reduce((acc, c) => {
      acc[c.segment] = (acc[c.segment] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  const segmentDominant = Object.entries(segmentMaxRisque).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Target className="w-8 h-8" style={{ color: '#cca026' }} />
          <h1 style={{ color: '#201b54' }}>Dashboard Analytique Unifié E³W - Tour de Contrôle</h1>
        </div>
        <p className="text-gray-500">
          Vue d'ensemble du portefeuille et prédictions (Horizon: {horizon} jours)
        </p>
      </div>

      {/* HAUT: KPIs Globaux - FORMATAGE COMPACT */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-6 bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-red-600 rounded-lg">
              <TrendingDown className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs text-red-600 uppercase tracking-wide">Taux Churn Global</p>
              <p className="text-sm text-gray-600">Prédiction {horizon}j</p>
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-5xl text-red-700">{tauxChurnGlobal}%</span>
            <span className="text-sm text-gray-500">du portefeuille</span>
          </div>
          <div className="h-2 bg-red-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-red-600 rounded-full" 
              style={{ width: `${tauxChurnGlobal}%` }}
            />
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-orange-50 to-yellow-50 border-2 border-orange-200 rounded-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-orange-600 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs text-orange-600 uppercase tracking-wide">Taux Dormance Global</p>
              <p className="text-sm text-gray-600">Prédiction {horizon}j</p>
            </div>
          </div>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-5xl text-orange-700">{tauxDormanceGlobal}%</span>
            <span className="text-sm text-gray-500">inactifs</span>
          </div>
          <div className="h-2 bg-orange-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-orange-600 rounded-full" 
              style={{ width: `${tauxDormanceGlobal}%` }}
            />
          </div>
        </div>

        <div className="p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-2 rounded-xl" style={{ borderColor: '#201b54' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#201b54' }}>
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide" style={{ color: '#201b54' }}>Montant Total à Risque</p>
              <p className="text-sm text-gray-600">Horizon {horizon}j</p>
            </div>
          </div>
          <div className="mb-2">
            <span className="text-4xl" style={{ color: '#201b54' }}>
              {formatFCFA(montantRisqueTotal)}
            </span>
          </div>
          <p className="text-xs text-gray-500">Encours + Revenus menacés</p>
        </div>
      </div>

      {/* MILIEU: Vue d'Ensemble & Synthèse */}
      <div className="grid grid-cols-2 gap-6">
        {/* Carte du Cameroun (Barres Empilées 100%) - DONNÉES RÉALISTES */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <MapPin className="w-6 h-6" style={{ color: '#201b54' }} />
            <div>
              <h3 style={{ color: '#201b54' }}>Distribution du Risque par Ville (Réalité Économique)</h3>
              <p className="text-sm text-gray-500">Douala & Yaoundé concentrent 75% du portefeuille - Triées par risque</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={villesDataComplete} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="ville" 
                tick={{ fontSize: 11, fill: '#6b7280' }}
                angle={-15}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                label={{ value: 'Répartition (%)', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
                formatter={(value: any, name: string, props: any) => {
                  const clients = props.payload.clients;
                  return [`${value}% (${formatNumber(Math.floor(clients * parseFloat(value) / 100))} clients)`, name];
                }}
              />
              <Bar dataKey="Risque Élevé" stackId="a" fill="#ef4444" />
              <Bar dataKey="Risque Moyen" stackId="a" fill="#f97316" />
              <Bar dataKey="Sain" stackId="a" fill="#22c55e" />
            </BarChart>
          </ResponsiveContainer>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div className="flex items-center gap-2 p-2 bg-red-50 rounded">
              <div className="w-3 h-3 rounded-full bg-red-600" />
              <span className="text-xs">Risque Élevé</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-orange-50 rounded">
              <div className="w-3 h-3 rounded-full bg-orange-600" />
              <span className="text-xs">Risque Moyen</span>
            </div>
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
              <div className="w-3 h-3 rounded-full bg-green-600" />
              <span className="text-xs">Sain</span>
            </div>
          </div>
        </div>

        {/* Synthèse E³W */}
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border-2 rounded-xl p-6" style={{ borderColor: '#cca026' }}>
          <div className="flex items-center gap-3 mb-6">
            <Brain className="w-8 h-8" style={{ color: '#cca026' }} />
            <div>
              <h3 style={{ color: '#201b54' }}>Synthèse E³W - Insights Clés</h3>
              <p className="text-sm text-gray-500">Ce qui s'est passé → Pourquoi → Ce qui va se passer</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Ce qui s'est passé */}
            <div className="p-4 bg-white rounded-xl shadow-sm border-l-4 border-blue-600">
              <p className="text-xs text-blue-600 uppercase tracking-wide mb-2">Ce qui s'est passé (Analytics)</p>
              <p className="text-sm" style={{ color: '#201b54' }}>
                <strong>{formatNumber(clients.filter(c => c.scoreChurn > 70 || c.scoreDormance > 70).length)}</strong> clients 
                détectés à risque sur un portefeuille de <strong>{formatNumber(clients.length)}</strong>
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Concentré à {agenceMaxRisque?.ville} ({agenceMaxRisque?.tauxRisque}% de risque)
              </p>
            </div>

            {/* Pourquoi */}
            <div className="p-4 bg-white rounded-xl shadow-sm border-l-4 border-orange-600">
              <p className="text-xs text-orange-600 uppercase tracking-wide mb-2">Pourquoi (Intelligence IA)</p>
              <p className="text-sm" style={{ color: '#201b54' }}>
                Le segment <strong>{segmentDominant?.[0]}</strong> est le plus touché avec{' '}
                <strong>{formatNumber(segmentDominant?.[1] || 0)}</strong> clients à risque élevé
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Facteurs dominants : Frais bancaires élevés + Concurrence mobile money
              </p>
            </div>

            {/* Ce qui va se passer */}
            <div className="p-4 bg-white rounded-xl shadow-sm border-l-4 border-red-600">
              <p className="text-xs text-red-600 uppercase tracking-wide mb-2">Ce qui va se passer (Prédiction)</p>
              <p className="text-sm" style={{ color: '#201b54' }}>
                Sans action : perte potentielle de <strong>{formatFCFA(montantRisqueTotal)}</strong> sur {horizon} jours
              </p>
              <button
                onClick={onLaunchCampaign}
                className="mt-3 w-full px-4 py-2 rounded-lg text-white text-sm transition-all shadow-md hover:shadow-lg"
                style={{ backgroundColor: '#cca026' }}
              >
                Lancer Campagne de Rétention
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* BAS: Top 10 Clients Critiques - TABLEAU ÉPURÉ (Liste d'Alerte) */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 style={{ color: '#201b54' }}>Top 10 Clients Critiques - Liste d'Alerte</h2>
            <p className="text-sm text-gray-500">Classement par Score de Priorité (Risque × Valeur)</p>
          </div>
          
          <div className="flex gap-2">
            {(['tous', 'entreprises', 'salaries', 'independants'] as FilterType[]).map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                  filterType === type 
                    ? 'text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={filterType === type ? { backgroundColor: '#cca026' } : {}}
              >
                {type === 'tous' ? 'Tous' : 
                 type === 'entreprises' ? 'Entreprises' :
                 type === 'salaries' ? 'Salariés' : 'Indépendants'}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Client</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Agence</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Valeur</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Priorité</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Action</th>
              </tr>
            </thead>
            <tbody>
              {top10Clients.map((client, idx) => {
                const badge = getPriorityBadge(client.priorityScore, client);
                const valeur = client.revenuMensuelFCFA * 12 + client.encoursCreditFCFA * 0.1;

                return (
                  <tr
                    key={client.id}
                    className={`border-b border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'} hover:bg-blue-50/30 transition-colors`}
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
                        {client.type === 'Entreprise' ? 'PME' : client.segment.slice(0, -1)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <p className="text-xs text-gray-600">{client.agence}</p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <p className="text-sm" style={{ color: '#201b54' }}>
                        {formatFCFA(valeur)}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center">
                        <span 
                          className="px-3 py-1 rounded-lg text-sm font-semibold"
                          style={{ backgroundColor: badge.bgColor, color: badge.color }}
                        >
                          {client.priorityScore}%
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{badge.label}</p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => setSelectedClientForDetail(client)}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-[#cca026] hover:text-white transition-all text-gray-700 text-xs mx-auto"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Voir Fiche</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Fiche Client Détaillée */}
      {selectedClientForDetail && (
        <ProfilClient360
          client={selectedClientForDetail}
          onClose={() => setSelectedClientForDetail(null)}
          onActionApplied={(clientId, action) => {
            console.log(`Action appliquée: ${action} pour client ${clientId}`);
          }}
        />
      )}
    </div>
  );
}