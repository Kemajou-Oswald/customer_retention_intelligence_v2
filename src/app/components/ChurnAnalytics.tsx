import { TrendingDown, Users, DollarSign, AlertTriangle, Target, Zap, Activity } from 'lucide-react';
import { Client, formatFCFA } from '../data/clientsData';
import { useTimeHorizon } from '../context/TimeHorizonContext';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';

interface ChurnAnalyticsProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

export function ChurnAnalytics({ clients, onSelectClient }: ChurnAnalyticsProps) {
  const { horizon } = useTimeHorizon();

  // Calcul dynamique basé sur l'horizon temporel
  const facteurHorizon = horizon / 30; // 1x pour 30j, 2x pour 60j, 3x pour 90j

  // ZONE 1: KPIs & Typologie
  const churnVolontaire = Math.floor(clients.filter(c => c.scoreChurn > 85).length * facteurHorizon);
  const churnPassif = Math.floor(clients.filter(c => c.scoreChurn > 70 && c.scoreDormance > 80).length * facteurHorizon);
  const churnPartiel = Math.floor(clients.filter(c => c.scoreChurn > 60 && c.fluxEntrantsEvolutionPct < -30).length * facteurHorizon);
  
  const montantVolontaire = clients
    .filter(c => c.scoreChurn > 85)
    .reduce((sum, c) => sum + c.encoursCreditFCFA, 0) * facteurHorizon;

  // Évolution N vs N-1
  const evolutionChurn = [
    { mois: 'Jan', anneeActuelle: 8.2, anneePrecedente: 7.5 },
    { mois: 'Fév', anneeActuelle: 8.5, anneePrecedente: 7.8 },
    { mois: 'Mar', anneeActuelle: 9.1, anneePrecedente: 8.2 },
    { mois: 'Avr', anneeActuelle: 9.8, anneePrecedente: 8.5 },
    { mois: 'Mai', anneeActuelle: 10.2, anneePrecedente: 9.1 },
    { mois: 'Juin', anneeActuelle: 11.5, anneePrecedente: 9.8 },
    { mois: 'Juil', anneeActuelle: 12.1, anneePrecedente: 10.2 },
    { mois: 'Août', anneeActuelle: 11.8, anneePrecedente: 10.5 },
    { mois: 'Sep', anneeActuelle: 10.9, anneePrecedente: 9.7 },
    { mois: 'Oct', anneeActuelle: 11.3, anneePrecedente: 10.1 },
    { mois: 'Nov', anneeActuelle: 12.8, anneePrecedente: 11.2 },
    { mois: 'Déc', anneeActuelle: 15.3, anneePrecedente: 13.5, alerte: true }
  ];

  // ZONE 2: Matrice de Risque (Heatmap Data)
  const matriceRisque = [
    { segment: 'PME Haut Revenu', risque: 95, revenu: 'Haut', perte: 1850000000 },
    { segment: 'Entreprises Revenu Élevé', risque: 88, revenu: 'Haut', perte: 1200000000 },
    { segment: 'Salariés Moyen Revenu', risque: 72, revenu: 'Moyen', perte: 450000000 },
    { segment: 'Indépendants Haut Revenu', risque: 68, revenu: 'Haut', perte: 380000000 },
    { segment: 'PME Revenu Moyen', risque: 55, revenu: 'Moyen', perte: 220000000 },
    { segment: 'Salariés Faible Revenu', risque: 45, revenu: 'Faible', perte: 85000000 },
    { segment: 'Jeunes Actifs', risque: 38, revenu: 'Faible', perte: 42000000 },
    { segment: 'Indépendants Faible', risque: 32, revenu: 'Faible', perte: 28000000 }
  ].sort((a, b) => b.risque - a.risque);

  // Facteurs Explicatifs (Ordre décroissant)
  const facteursChurn = [
    { raison: 'Frais bancaires trop élevés', impact: 42 },
    { raison: 'Mauvais service client', impact: 28 },
    { raison: 'Offre concurrente plus attractive', impact: 18 },
    { raison: 'Inactivité digitale (pas d\'app)', impact: 7 },
    { raison: 'Problèmes techniques récurrents', impact: 5 }
  ];

  // ZONE 3: Prédictions
  const clientsPredictifs = clients
    .filter(c => c.scoreChurn > 60)
    .map(c => ({
      ...c,
      probabiliteChurn: Math.min(95, c.scoreChurn * (facteurHorizon * 0.8)),
      revenuASauver: c.revenuMensuelFCFA * 12
    }))
    .sort((a, b) => b.probabiliteChurn - a.probabiliteChurn)
    .slice(0, 15);

  // Simulateur d'Impact
  const top1000Clients = clients
    .filter(c => c.scoreChurn > 70)
    .sort((a, b) => (b.encoursCreditFCFA * b.scoreChurn) - (a.encoursCreditFCFA * a.scoreChurn))
    .slice(0, 1000);
  
  const gainEstime = top1000Clients.reduce((sum, c) => sum + (c.revenuMensuelFCFA * 6), 0);

  const getHeatmapColor = (risque: number) => {
    if (risque > 80) return '#dc2626'; // Rouge vif
    if (risque > 60) return '#f97316'; // Orange
    if (risque > 40) return '#fbbf24'; // Jaune
    return '#22c55e'; // Vert
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <TrendingDown className="w-8 h-8 text-red-600" />
          <h1 style={{ color: '#201b54' }}>Churn Analytics - La Perte Client</h1>
        </div>
        <p className="text-gray-500">
          Analyse complète du départ client (Horizon: {horizon} jours)
        </p>
      </div>

      {/* ZONE 1: KPIs & Typologie */}
      <div className="space-y-4">
        <h2 className="flex items-center gap-2" style={{ color: '#201b54' }}>
          <Activity className="w-6 h-6" />
          Zone 1 - KPIs & Typologie du Churn
        </h2>

        <div className="grid grid-cols-4 gap-4">
          {/* Churn Volontaire */}
          <div className="col-span-2 p-6 bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-red-600 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs text-red-600 uppercase tracking-wide">Churn Volontaire</p>
                <p className="text-sm text-gray-600">Clôture de compte</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-1">Nombre de clients</p>
                <p className="text-3xl text-red-700">{churnVolontaire}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Montant à risque</p>
                <p className="text-xl text-red-700">{formatFCFA(montantVolontaire, true)}</p>
              </div>
            </div>
            <div className="mt-3 p-2 bg-red-100 rounded text-xs text-red-800">
              ⚠️ Prédiction à {horizon} jours
            </div>
          </div>

          {/* Churn Passif */}
          <div className="p-6 bg-white border border-gray-200 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-orange-600" />
              <p className="text-xs text-gray-500 uppercase tracking-wide">Churn Passif</p>
            </div>
            <p className="text-xs text-gray-600 mb-2">Compte ouvert sans valeur</p>
            <p className="text-3xl text-orange-600 mb-2">{churnPassif}</p>
            <p className="text-xs text-gray-500">Clients concernés ({horizon}j)</p>
          </div>

          {/* Churn Partiel */}
          <div className="p-6 bg-white border border-gray-200 rounded-xl">
            <div className="flex items-center gap-2 mb-3">
              <TrendingDown className="w-5 h-5 text-yellow-600" />
              <p className="text-xs text-gray-500 uppercase tracking-wide">Churn Partiel</p>
            </div>
            <p className="text-xs text-gray-600 mb-2">Baisse drastique d'usage</p>
            <p className="text-3xl text-yellow-600 mb-2">{churnPartiel}</p>
            <p className="text-xs text-gray-500">Baisse &gt; 30% ({horizon}j)</p>
          </div>
        </div>

        {/* Graphique d'Évolution */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="mb-4" style={{ color: '#201b54' }}>
            Évolution du Taux de Churn (N vs N-1)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={evolutionChurn}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="mois" tick={{ fontSize: 12, fill: '#6b7280' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} domain={[0, 20]} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="anneePrecedente" 
                stroke="#94a3b8" 
                strokeWidth={2}
                name="2024"
                strokeDasharray="5 5"
              />
              <Line 
                type="monotone" 
                dataKey="anneeActuelle" 
                stroke="#ef4444" 
                strokeWidth={3}
                name="2025"
              />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <p className="text-sm text-red-900">
                <strong>Pic anormal détecté en Décembre</strong> - Taux de churn à 15.3% (+13% vs 2024)
              </p>
            </div>
            <p className="text-xs text-red-700 mt-2 ml-7">
              Cause probable : Période de fin d'année + offres concurrentes agressives
            </p>
          </div>
        </div>
      </div>

      {/* ZONE 2: Segmentation & Causes */}
      <div className="space-y-4">
        <h2 className="flex items-center gap-2" style={{ color: '#201b54' }}>
          <Target className="w-6 h-6" />
          Zone 2 - Segmentation & Causes Racines
        </h2>

        <div className="grid grid-cols-2 gap-6">
          {/* Matrice de Risque Heatmap */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="mb-4" style={{ color: '#201b54' }}>
              Matrice de Risque (Où perd-on le plus ?)
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Segment × Niveau de Revenu (Trié par perte décroissante)
            </p>
            <div className="space-y-2">
              {matriceRisque.map((item, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-lg border-2 transition-all hover:shadow-lg cursor-pointer"
                  style={{ 
                    backgroundColor: `${getHeatmapColor(item.risque)}15`,
                    borderColor: getHeatmapColor(item.risque)
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="text-sm mb-1" style={{ color: '#201b54' }}>
                        {item.segment}
                      </p>
                      <p className="text-xs text-gray-600">
                        Perte estimée: {formatFCFA(item.perte, true)}
                      </p>
                    </div>
                    <div className="text-right">
                      <div 
                        className="text-2xl mb-1"
                        style={{ color: getHeatmapColor(item.risque) }}
                      >
                        {item.risque}%
                      </div>
                      <p className="text-xs text-gray-500">Risque</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Facteurs Explicatifs */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="mb-4" style={{ color: '#201b54' }}>
              Pourquoi partent-ils ? (IA Explicable)
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              Facteurs de départ triés par impact (Ordre décroissant)
            </p>
            <div className="space-y-4">
              {facteursChurn.map((facteur, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm" style={{ color: '#201b54' }}>
                      {idx + 1}. {facteur.raison}
                    </span>
                    <span className="text-sm font-bold" style={{ color: '#ef4444' }}>
                      {facteur.impact}%
                    </span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${facteur.impact}%`,
                        backgroundColor: idx === 0 ? '#dc2626' : 
                                       idx === 1 ? '#ef4444' : 
                                       idx === 2 ? '#f97316' : '#fbbf24'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
              <p className="text-sm text-blue-900">
                💡 <strong>Action prioritaire :</strong> Réviser la grille tarifaire (42% des départs)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ZONE 3: Prédictions & Actions */}
      <div className="space-y-4">
        <h2 className="flex items-center gap-2" style={{ color: '#201b54' }}>
          <Zap className="w-6 h-6" style={{ color: '#cca026' }} />
          Zone 3 - Prédictions & Actions
        </h2>

        {/* Simulateur d'Impact */}
        <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 rounded-xl" style={{ borderColor: '#22c55e' }}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <DollarSign className="w-8 h-8 text-green-600" />
                <h3 className="text-green-900">Simulateur d'Impact - Scénario Optimiste</h3>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Si on agit sur les <strong>1000 clients</strong> les plus critiques (Score Churn &gt; 70%)
              </p>
              <div className="flex items-baseline gap-3">
                <span className="text-xs text-gray-600">Gain estimé sur {horizon} jours :</span>
                <span className="text-4xl text-green-700">{formatFCFA(gainEstime, true)}</span>
              </div>
            </div>
            <button 
              className="px-6 py-3 rounded-xl text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: '#22c55e' }}
            >
              Lancer la campagne
            </button>
          </div>
        </div>

        {/* Tableau Prédictif */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="mb-4" style={{ color: '#201b54' }}>
            Clients à Risque Immédiat (Horizon: {horizon} jours)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#F4F6F9' }}>
                  <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Client</th>
                  <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Risque</th>
                  <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">
                    Probabilité Churn ({horizon}j)
                  </th>
                  <th className="text-right py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Revenu à Sauver</th>
                  <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Action</th>
                </tr>
              </thead>
              <tbody>
                {clientsPredictifs.map((client, idx) => (
                  <tr
                    key={client.id}
                    onClick={() => onSelectClient(client)}
                    className={`border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <p className="text-sm">
                        {client.type === 'Entreprise' ? client.nom : `${client.prenom} ${client.nom}`}
                      </p>
                      <p className="text-xs text-gray-500">{client.agence}</p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${client.scoreChurn}%`,
                              backgroundColor: client.scoreChurn > 80 ? '#dc2626' : 
                                             client.scoreChurn > 60 ? '#f97316' : '#fbbf24'
                            }}
                          />
                        </div>
                        <span className="text-sm">{client.scoreChurn}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-sm px-3 py-1 rounded ${
                        client.probabiliteChurn > 80 ? 'bg-red-100 text-red-700' :
                        client.probabiliteChurn > 60 ? 'bg-orange-100 text-orange-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {client.probabiliteChurn.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-sm">
                      {formatFCFA(client.revenuASauver, true)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectClient(client);
                        }}
                        className="text-xs px-3 py-1 rounded-lg text-white hover:opacity-90"
                        style={{ backgroundColor: '#cca026' }}
                      >
                        Détails
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
