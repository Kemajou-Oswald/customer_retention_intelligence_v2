import { Calendar, User, Activity, TrendingUp, Filter, BarChart3, ArrowUpDown, ChevronDown } from 'lucide-react';
import { ActionLog } from '../data/clientsData';
import { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';

interface HistoriqueLogsProps {
  logs: ActionLog[];
}

type FilterType = 'tous' | 'Analyse' | 'Action Marketing' | 'Appel Client' | 'SMS' | 'Email' | 'Visite';
type PeriodeType = '7j' | '30j' | '90j' | 'tout';

export function HistoriqueLogs({ logs }: HistoriqueLogsProps) {
  const [filterType, setFilterType] = useState<FilterType>('tous');
  const [periode, setPeriode] = useState<PeriodeType>('30j');
  const [selectedCampagne, setSelectedCampagne] = useState<string | null>(null);

  const getTypeColor = (type: ActionLog['typeAction']) => {
    switch (type) {
      case 'Analyse': return 'bg-blue-100 text-blue-700';
      case 'Action Marketing': return 'bg-purple-100 text-purple-700';
      case 'Appel Client': return 'bg-green-100 text-green-700';
      case 'SMS': return 'bg-orange-100 text-orange-700';
      case 'Email': return 'bg-cyan-100 text-cyan-700';
      case 'Visite': return 'bg-pink-100 text-pink-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const formatDate = (date: Date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  // Filtrage des logs
  const getFilteredLogs = () => {
    let filtered = logs;

    // Filtre par type
    if (filterType !== 'tous') {
      filtered = filtered.filter(log => log.typeAction === filterType);
    }

    // Filtre par période
    const now = new Date();
    const periodeDays = periode === '7j' ? 7 : periode === '30j' ? 30 : periode === '90j' ? 90 : 9999;
    filtered = filtered.filter(log => {
      const diff = (now.getTime() - log.dateHeure.getTime()) / (1000 * 60 * 60 * 24);
      return diff <= periodeDays;
    });

    return filtered.sort((a, b) => b.dateHeure.getTime() - a.dateHeure.getTime());
  };

  const filteredLogs = getFilteredLogs();

  // Statistiques
  const totalActions = filteredLogs.length;
  const actionsAvecImpact = filteredLogs.filter(log => log.impactMesure).length;
  const tauxSucces = totalActions > 0 ? ((actionsAvecImpact / totalActions) * 100).toFixed(1) : '0';

  // Campagnes avec résultats (simulées)
  const campagnes = [
    {
      id: 'camp1',
      nom: 'Réactivation Dormants Douala',
      date: '15 Déc 2025',
      cibles: 450,
      reussite: 312,
      scoreChurnAvant: 12.3,
      scoreChurnApres: 10.8,
      scoreDormanceAvant: 18.5,
      scoreDormanceApres: 15.2,
      ca: 140500000
    },
    {
      id: 'camp2',
      nom: 'Rétention PME Yaoundé',
      date: '08 Déc 2025',
      cibles: 180,
      reussite: 145,
      scoreChurnAvant: 15.7,
      scoreChurnApres: 13.2,
      scoreDormanceAvant: 11.3,
      scoreDormanceApres: 10.1,
      ca: 285000000
    },
    {
      id: 'camp3',
      nom: 'Offre Spéciale Salariés',
      date: '01 Déc 2025',
      cibles: 1200,
      reussite: 684,
      scoreChurnAvant: 9.2,
      scoreChurnApres: 7.8,
      scoreDormanceAvant: 14.6,
      scoreDormanceApres: 12.3,
      ca: 95000000
    }
  ];

  // Évolution mensuelle
  const evolutionMensuelle = [
    { mois: 'Juil', actions: 145, avecImpact: 98 },
    { mois: 'Août', actions: 178, avecImpact: 125 },
    { mois: 'Sep', actions: 203, avecImpact: 152 },
    { mois: 'Oct', actions: 189, avecImpact: 138 },
    { mois: 'Nov', actions: 256, avecImpact: 182 },
    { mois: 'Déc', actions: 312, avecImpact: 237 }
  ];

  // Répartition par type
  const repartitionType = [
    { type: 'SMS', count: filteredLogs.filter(l => l.typeAction === 'SMS').length },
    { type: 'Email', count: filteredLogs.filter(l => l.typeAction === 'Email').length },
    { type: 'Appel', count: filteredLogs.filter(l => l.typeAction === 'Appel Client').length },
    { type: 'Visite', count: filteredLogs.filter(l => l.typeAction === 'Visite').length },
    { type: 'Marketing', count: filteredLogs.filter(l => l.typeAction === 'Action Marketing').length },
    { type: 'Analyse', count: filteredLogs.filter(l => l.typeAction === 'Analyse').length }
  ].filter(item => item.count > 0)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Activity className="w-8 h-8" style={{ color: '#cca026' }} />
          <h1 style={{ color: '#201b54' }}>Historique & Traçabilité E³W</h1>
        </div>
        <p className="text-gray-500">Journal complet des actions effectuées avec impact mesurable</p>
      </div>

      {/* Filtres */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Filter className="w-5 h-5 text-gray-500" />
            
            {/* Filtre Type */}
            <div>
              <p className="text-xs text-gray-500 mb-2">Type d'action</p>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as FilterType)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#cca026]"
                style={{ color: '#201b54' }}
              >
                <option value="tous">Tous les types</option>
                <option value="Analyse">Analyse</option>
                <option value="Action Marketing">Action Marketing</option>
                <option value="Appel Client">Appel Client</option>
                <option value="SMS">SMS</option>
                <option value="Email">Email</option>
                <option value="Visite">Visite</option>
              </select>
            </div>

            {/* Filtre Période */}
            <div>
              <p className="text-xs text-gray-500 mb-2">Période</p>
              <div className="flex gap-2">
                {(['7j', '30j', '90j', 'tout'] as PeriodeType[]).map(p => (
                  <button
                    key={p}
                    onClick={() => setPeriode(p)}
                    className={`px-4 py-2 rounded-lg text-sm transition-all ${
                      periode === p ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    style={periode === p ? { backgroundColor: '#cca026' } : {}}
                  >
                    {p === 'tout' ? 'Tout' : p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500">Résultats filtrés</p>
            <p className="text-2xl" style={{ color: '#cca026' }}>
              {filteredLogs.length.toLocaleString('fr-FR')}
            </p>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-4 gap-4">
        <div className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300 rounded-xl">
          <div className="flex items-center gap-3 mb-3">
            <Activity className="w-6 h-6 text-blue-600" />
            <p className="text-xs text-blue-600 uppercase tracking-wide">Total Actions</p>
          </div>
          <p className="text-4xl text-blue-700 font-bold">{totalActions.toLocaleString('fr-FR')}</p>
          <p className="text-xs text-gray-600 mt-2">Sur {periode === 'tout' ? 'toute la période' : periode}</p>
        </div>

        <div className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 rounded-xl">
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="w-6 h-6 text-green-600" />
            <p className="text-xs text-green-600 uppercase tracking-wide">Avec Impact</p>
          </div>
          <p className="text-4xl text-green-700 font-bold">{actionsAvecImpact.toLocaleString('fr-FR')}</p>
          <p className="text-xs text-gray-600 mt-2">Actions mesurées</p>
        </div>

        <div className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-2 border-orange-300 rounded-xl">
          <div className="flex items-center gap-3 mb-3">
            <User className="w-6 h-6 text-orange-600" />
            <p className="text-xs text-orange-600 uppercase tracking-wide">Utilisateurs Actifs</p>
          </div>
          <p className="text-4xl text-orange-700 font-bold">
            {new Set(filteredLogs.map(l => l.utilisateur)).size}
          </p>
          <p className="text-xs text-gray-600 mt-2">Collaborateurs E³W</p>
        </div>

        <div className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-300 rounded-xl">
          <div className="flex items-center gap-3 mb-3">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            <p className="text-xs text-purple-600 uppercase tracking-wide">Taux de Succès</p>
          </div>
          <p className="text-4xl text-purple-700 font-bold">{tauxSucces}%</p>
          <p className="text-xs text-gray-600 mt-2">Efficacité globale</p>
        </div>
      </div>

      {/* Analytics: Évolution & Répartition */}
      <div className="grid grid-cols-2 gap-6">
        {/* Évolution Mensuelle */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="mb-4" style={{ color: '#201b54' }}>
            Évolution Mensuelle des Actions
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={evolutionMensuelle}>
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
                dataKey="actions" 
                stroke="#94a3b8" 
                strokeWidth={2}
                name="Total actions"
              />
              <Line 
                type="monotone" 
                dataKey="avecImpact" 
                stroke="#22c55e" 
                strokeWidth={3}
                name="Avec impact"
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-500 mt-3">
            Tendance positive : +45% d'actions avec impact vs trimestre précédent
          </p>
        </div>

        {/* Répartition par Type */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="mb-4" style={{ color: '#201b54' }}>
            Répartition par Type d'Action
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={repartitionType}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="type" tick={{ fontSize: 11, fill: '#6b7280' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                {repartitionType.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`}
                    fill={index === 0 ? '#cca026' : 
                          index === 1 ? '#f97316' : 
                          index === 2 ? '#22c55e' : 
                          index === 3 ? '#3b82f6' : '#8b5cf6'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-500 mt-3">
            SMS = canal le plus utilisé (efficacité 57%)
          </p>
        </div>
      </div>

      {/* Campagnes avec Résultats Avant/Après */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="mb-4" style={{ color: '#201b54' }}>
          Campagnes Récentes - Comparaison Avant / Après
        </h3>
        <div className="space-y-4">
          {campagnes.map((camp) => (
            <div key={camp.id}>
              <div 
                onClick={() => setSelectedCampagne(selectedCampagne === camp.id ? null : camp.id)}
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${
                  selectedCampagne === camp.id 
                    ? 'bg-yellow-50' 
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                }`}
                style={selectedCampagne === camp.id ? { borderColor: '#cca026' } : {}}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="w-5 h-5 text-gray-500" />
                      <h4 style={{ color: '#201b54' }}>{camp.nom}</h4>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-gray-500">Date: </span>
                        <span className="text-gray-700">{camp.date}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Cibles: </span>
                        <span className="text-gray-700">{camp.cibles.toLocaleString('fr-FR')}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Réussite: </span>
                        <span className="text-green-600 font-bold">
                          {camp.reussite.toLocaleString('fr-FR')} ({((camp.reussite/camp.cibles)*100).toFixed(0)}%)
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform ${
                    selectedCampagne === camp.id ? 'rotate-180' : ''
                  }`} />
                </div>
              </div>

              {/* Détails Avant/Après */}
              {selectedCampagne === camp.id && (
                <div className="mt-4 p-6 bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 rounded-xl">
                  <h4 className="mb-4 text-sm" style={{ color: '#201b54' }}>
                    Impact sur les KPIs E³W
                  </h4>
                  <div className="grid grid-cols-2 gap-6">
                    {/* Churn */}
                    <div className="p-4 bg-white rounded-xl">
                      <p className="text-sm text-gray-600 mb-3">Score de Churn</p>
                      <div className="flex items-baseline gap-4 mb-3">
                        <div>
                          <p className="text-xs text-gray-500">Avant</p>
                          <p className="text-3xl text-red-600">{camp.scoreChurnAvant}%</p>
                        </div>
                        <span className="text-2xl text-gray-400">→</span>
                        <div>
                          <p className="text-xs text-gray-500">Après</p>
                          <p className="text-3xl text-green-600 font-bold">{camp.scoreChurnApres}%</p>
                        </div>
                      </div>
                      <p className="text-sm text-green-700">
                        <TrendingUp className="w-4 h-4 inline mr-1" />
                        <strong>-{(camp.scoreChurnAvant - camp.scoreChurnApres).toFixed(1)} points</strong>
                      </p>
                    </div>

                    {/* Dormance */}
                    <div className="p-4 bg-white rounded-xl">
                      <p className="text-sm text-gray-600 mb-3">Score de Dormance</p>
                      <div className="flex items-baseline gap-4 mb-3">
                        <div>
                          <p className="text-xs text-gray-500">Avant</p>
                          <p className="text-3xl text-orange-600">{camp.scoreDormanceAvant}%</p>
                        </div>
                        <span className="text-2xl text-gray-400">→</span>
                        <div>
                          <p className="text-xs text-gray-500">Après</p>
                          <p className="text-3xl text-green-600 font-bold">{camp.scoreDormanceApres}%</p>
                        </div>
                      </div>
                      <p className="text-sm text-green-700">
                        <TrendingUp className="w-4 h-4 inline mr-1" />
                        <strong>-{(camp.scoreDormanceAvant - camp.scoreDormanceApres).toFixed(1)} points</strong>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                    <p className="text-sm text-blue-900">
                      <strong>CA Généré:</strong> {(camp.ca / 1000000).toFixed(1)}M FCFA - 
                      ROI estimé à {((camp.ca / (camp.cibles * 150)) * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tableau des logs */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 style={{ color: '#201b54' }}>Journal Détaillé des Actions</h3>
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-500">Triés par date (récent d'abord)</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Date/Heure
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Utilisateur
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Type d'Action
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Détail
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Client
                </th>
                <th className="text-left py-4 px-6 text-xs text-gray-500 uppercase tracking-wide">
                  Impact Mesuré
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.slice(0, 50).map((log, idx) => (
                <tr 
                  key={log.id}
                  className={`border-b border-gray-100 hover:bg-gray-50 transition-colors ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                  }`}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700">
                        {formatDate(log.dateHeure)}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs text-white"
                        style={{ backgroundColor: '#201b54' }}
                      >
                        {log.utilisateur.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-sm text-gray-700">{log.utilisateur}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`text-xs px-3 py-1 rounded-full ${getTypeColor(log.typeAction)}`}>
                      {log.typeAction}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-700">
                    {log.detail}
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="text-sm text-gray-700">{log.clientNom}</p>
                      <p className="text-xs text-gray-500">{log.clientId}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    {log.impactMesure ? (
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-green-700">{log.impactMesure}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Affichage de 1 à {Math.min(50, filteredLogs.length)} sur {filteredLogs.length.toLocaleString('fr-FR')} entrées
          </p>
        </div>
      </div>
    </div>
  );
}