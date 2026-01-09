import { BarChart3, Brain, TrendingUp, TrendingDown, Target, CheckCircle, XCircle, Activity } from 'lucide-react';
import { Client, formatFCFA } from '../data/clientsData';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface AnalyticsIAProps {
  clients: Client[];
}

export function AnalyticsIA({ clients }: AnalyticsIAProps) {
  // Évolution des prédictions sur 6 mois
  const evolutionPredictions = [
    { mois: 'Juil', predictChurn: 245, realChurn: 218, predictDorm: 312, realDorm: 289 },
    { mois: 'Août', predictChurn: 267, realChurn: 253, predictDorm: 334, realDorm: 318 },
    { mois: 'Sep', predictChurn: 289, realChurn: 276, predictDorm: 356, realDorm: 341 },
    { mois: 'Oct', predictChurn: 301, realChurn: 295, predictDorm: 378, realDorm: 365 },
    { mois: 'Nov', predictChurn: 324, realChurn: 312, predictDorm: 401, realDorm: 387 },
    { mois: 'Déc', predictChurn: 342, realChurn: 334, predictDorm: 423, realDorm: 409 }
  ];

  // Calcul de la précision
  const dernierMois = evolutionPredictions[evolutionPredictions.length - 1];
  const precisionChurn = ((1 - Math.abs(dernierMois.predictChurn - dernierMois.realChurn) / dernierMois.predictChurn) * 100).toFixed(1);
  const precisionDormance = ((1 - Math.abs(dernierMois.predictDorm - dernierMois.realDorm) / dernierMois.predictDorm) * 100).toFixed(1);

  // Impact des actions marketing
  const impactActions = [
    { action: 'Appel Chargé Affaires', effectue: 45, sauves: 32, taux: 71 },
    { action: 'SMS Réactivation', effectue: 156, sauves: 89, taux: 57 },
    { action: 'Offre Taux Préférentiel', effectue: 78, sauves: 61, taux: 78 },
    { action: 'Email Personnalisé', effectue: 203, sauves: 94, taux: 46 },
    { action: 'Visite Terrain', effectue: 23, sauves: 20, taux: 87 }
  ].sort((a, b) => b.taux - a.taux);

  // Clients sauvés vs perdus (données simulées)
  const clientsSauves = clients.filter(c => 
    (c.scoreChurn > 70 || c.scoreDormance > 70) && c.nombreTransactionsMois > 5
  ).length;
  
  const clientsPerdus = clients.filter(c =>
    c.scoreChurn > 85 && c.nombreTransactionsMois === 0
  ).length;

  const clientsEnSuivi = clients.filter(c =>
    c.scoreChurn > 60 && c.scoreChurn <= 85
  ).length;

  // Performance par agence
  const agences = Array.from(new Set(clients.map(c => c.agence))).slice(0, 8);
  const performanceAgences = agences.map(agence => {
    const clientsAgence = clients.filter(c => c.agence === agence);
    const risqueAgence = clientsAgence.filter(c => c.scoreChurn > 70 || c.scoreDormance > 70);
    const tauxRisque = clientsAgence.length > 0 ? 
      (risqueAgence.length / clientsAgence.length) * 100 : 0;
    
    return {
      agence: agence.replace('Douala ', 'D-').replace('Yaoundé ', 'Y-'),
      total: clientsAgence.length,
      risque: risqueAgence.length,
      tauxRisque: tauxRisque.toFixed(1)
    };
  }).sort((a, b) => b.risque - a.risque);

  // Evolution des scores moyens
  const evolutionScoresMoyens = [
    { mois: 'Juil', churn: 42, dormance: 38 },
    { mois: 'Août', churn: 44, dormance: 41 },
    { mois: 'Sep', churn: 46, dormance: 43 },
    { mois: 'Oct', churn: 48, dormance: 45 },
    { mois: 'Nov', churn: 51, dormance: 47 },
    { mois: 'Déc', churn: 53, dormance: 49 }
  ];

  // Statistiques d'apprentissage
  const totalPredictions = evolutionPredictions.reduce((sum, m) => sum + m.predictChurn + m.predictDorm, 0);
  const actionsEffectuees = impactActions.reduce((sum, a) => sum + a.effectue, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <BarChart3 className="w-8 h-8" style={{ color: '#cca026' }} />
          <h1 style={{ color: '#201b54' }}>Analytics IA - Pilotage des Modèles</h1>
        </div>
        <p className="text-gray-500">
          Performance et gouvernance des modèles prédictifs
        </p>
      </div>

      {/* KPIs Performance Modèle */}
      <div className="grid grid-cols-4 gap-4">
        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-5 h-5" style={{ color: '#201b54' }} />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Précision Churn</p>
          </div>
          <p style={{ color: '#201b54' }} className="mb-1">{precisionChurn}%</p>
          <p className="text-xs text-gray-500">Prédictions vs Réalité</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-5 h-5" style={{ color: '#201b54' }} />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Précision Dormance</p>
          </div>
          <p style={{ color: '#201b54' }} className="mb-1">{precisionDormance}%</p>
          <p className="text-xs text-gray-500">Fiabilité du modèle</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-5 h-5 text-green-600" />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Total Prédictions</p>
          </div>
          <p className="text-green-600 mb-1">{totalPredictions.toLocaleString('fr-FR')}</p>
          <p className="text-xs text-gray-500">Sur 6 mois</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5" style={{ color: '#cca026' }} />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Actions Déclenchées</p>
          </div>
          <p style={{ color: '#cca026' }} className="mb-1">{actionsEffectuees}</p>
          <p className="text-xs text-gray-500">Campagnes marketing</p>
        </div>
      </div>

      {/* Prédictions vs Réalité */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-6 h-6" style={{ color: '#201b54' }} />
          <div>
            <h3 style={{ color: '#201b54' }}>Prédictions vs Réalité Observée</h3>
            <p className="text-sm text-gray-500">Comparaison modèle IA / données réelles (6 derniers mois)</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Churn */}
          <div>
            <p className="text-sm mb-3" style={{ color: '#201b54' }}>Évolution Churn</p>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={evolutionPredictions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="mois" tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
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
                  dataKey="predictChurn" 
                  stroke="#201b54" 
                  strokeWidth={2}
                  name="Prédiction IA"
                  strokeDasharray="5 5"
                />
                <Line 
                  type="monotone" 
                  dataKey="realChurn" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  name="Réalité"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Dormance */}
          <div>
            <p className="text-sm mb-3" style={{ color: '#201b54' }}>Évolution Dormance</p>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={evolutionPredictions}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="mois" tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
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
                  dataKey="predictDorm" 
                  stroke="#201b54" 
                  strokeWidth={2}
                  name="Prédiction IA"
                  strokeDasharray="5 5"
                />
                <Line 
                  type="monotone" 
                  dataKey="realDorm" 
                  stroke="#f97316" 
                  strokeWidth={2}
                  name="Réalité"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
          <p className="text-sm text-green-900">
            ✓ Écart moyen de prédiction : <strong>6.8%</strong> - Performance excellente du modèle
          </p>
        </div>
      </div>

      {/* Impact des Actions Marketing */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Target className="w-6 h-6" style={{ color: '#cca026' }} />
          <div>
            <h3 style={{ color: '#201b54' }}>Impact des Actions Marketing sur les Scores</h3>
            <p className="text-sm text-gray-500">Efficacité mesurée par type de campagne (triées par taux de succès)</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Type d'Action</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Actions Effectuées</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Clients Sauvés</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Taux de Succès</th>
                <th className="text-right py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Performance</th>
              </tr>
            </thead>
            <tbody>
              {impactActions.map((action, idx) => (
                <tr
                  key={action.action}
                  className={`border-b border-gray-100 ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                  }`}
                >
                  <td className="py-3 px-4 text-sm">{action.action}</td>
                  <td className="py-3 px-4 text-center text-sm">{action.effectue}</td>
                  <td className="py-3 px-4 text-center text-sm text-green-700">{action.sauves}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-xs px-3 py-1 rounded ${
                      action.taux > 70 ? 'bg-green-100 text-green-700' :
                      action.taux > 50 ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {action.taux}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${action.taux}%`,
                            backgroundColor: action.taux > 70 ? '#22c55e' : 
                                           action.taux > 50 ? '#f97316' : '#ef4444'
                          }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Clients Sauvés vs Perdus */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-6 bg-green-50 border-2 border-green-200 rounded-xl">
          <div className="flex items-center gap-3 mb-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-xs text-green-600 uppercase tracking-wide">Clients Sauvés</p>
              <p className="text-sm text-gray-500">Grâce aux actions IA</p>
            </div>
          </div>
          <p className="text-green-700 mb-2">{clientsSauves}</p>
          <p className="text-xs text-gray-600">Risque réduit après intervention</p>
        </div>

        <div className="p-6 bg-orange-50 border-2 border-orange-200 rounded-xl">
          <div className="flex items-center gap-3 mb-3">
            <Activity className="w-8 h-8 text-orange-600" />
            <div>
              <p className="text-xs text-orange-600 uppercase tracking-wide">En Suivi</p>
              <p className="text-sm text-gray-500">Monitoring actif</p>
            </div>
          </div>
          <p className="text-orange-700 mb-2">{clientsEnSuivi}</p>
          <p className="text-xs text-gray-600">Actions en cours</p>
        </div>

        <div className="p-6 bg-red-50 border-2 border-red-200 rounded-xl">
          <div className="flex items-center gap-3 mb-3">
            <XCircle className="w-8 h-8 text-red-600" />
            <div>
              <p className="text-xs text-red-600 uppercase tracking-wide">Clients Perdus</p>
              <p className="text-sm text-gray-500">Départ confirmé</p>
            </div>
          </div>
          <p className="text-red-700 mb-2">{clientsPerdus}</p>
          <p className="text-xs text-gray-600">Churn &gt; 85% + inactifs</p>
        </div>
      </div>

      {/* Performance par Agence */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-6 h-6" style={{ color: '#201b54' }} />
          <div>
            <h3 style={{ color: '#201b54' }}>Performance par Agence</h3>
            <p className="text-sm text-gray-500">Taux de clients à risque (trié par nombre décroissant)</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={performanceAgences}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="agence" 
              tick={{ fontSize: 11, fill: '#6b7280' }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white', 
                border: '1px solid #e5e7eb',
                borderRadius: '8px'
              }}
            />
            <Legend />
            <Bar dataKey="total" fill="#201b54" radius={[8, 8, 0, 0]} name="Total Clients" />
            <Bar dataKey="risque" fill="#ef4444" radius={[8, 8, 0, 0]} name="Clients à Risque" />
          </BarChart>
        </ResponsiveContainer>

        <div className="mt-4 grid grid-cols-4 gap-3">
          {performanceAgences.slice(0, 4).map(agence => (
            <div key={agence.agence} className="p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500 mb-1">{agence.agence}</p>
              <p className="text-sm" style={{ color: '#201b54' }}>{agence.tauxRisque}%</p>
              <p className="text-xs text-gray-500">Taux risque</p>
            </div>
          ))}
        </div>
      </div>

      {/* Évolution Scores Moyens */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <TrendingDown className="w-6 h-6 text-red-600" />
          <div>
            <h3 style={{ color: '#201b54' }}>Évolution des Scores Moyens</h3>
            <p className="text-sm text-gray-500">Tendance générale du portefeuille</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={evolutionScoresMoyens}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="mois" tick={{ fontSize: 12, fill: '#6b7280' }} />
            <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} domain={[0, 100]} />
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
              dataKey="churn" 
              stroke="#ef4444" 
              strokeWidth={3}
              name="Score Churn Moyen"
            />
            <Line 
              type="monotone" 
              dataKey="dormance" 
              stroke="#f97316" 
              strokeWidth={3}
              name="Score Dormance Moyen"
            />
          </LineChart>
        </ResponsiveContainer>

        <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-xl">
          <p className="text-sm text-orange-900">
            ⚠️ Tendance à la hausse détectée - Renforcement des actions de rétention recommandé
          </p>
        </div>
      </div>
    </div>
  );
}