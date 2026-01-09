import { Moon, DollarSign, TrendingDown, Zap, Target, AlertCircle, CheckCircle } from 'lucide-react';
import { Client, formatFCFA } from '../data/clientsData';
import { useTimeHorizon } from '../context/TimeHorizonContext';
import { ResponsiveContainer, FunnelChart, Funnel, LabelList, Tooltip } from 'recharts';

interface DormanceAnalyticsProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

export function DormanceAnalytics({ clients, onSelectClient }: DormanceAnalyticsProps) {
  const { horizon } = useTimeHorizon();

  // Calcul dynamique basé sur l'horizon
  const facteurHorizon = horizon / 30;

  // ZONE 1: Le Coût de la Dormance
  const montantsImmobilises = clients
    .filter(c => c.scoreDormance > 60)
    .reduce((sum, c) => sum + c.encoursCreditFCFA, 0);

  const dormance30j = clients.filter(c => 
    c.derniereTransactionJours > 30 && c.derniereTransactionJours <= 60
  ).length * facteurHorizon;
  
  const dormance90j = clients.filter(c => 
    c.derniereTransactionJours > 60 && c.derniereTransactionJours <= 180
  ).length * facteurHorizon;
  
  const dormanceTotale = clients.filter(c => 
    c.derniereTransactionJours > 180
  ).length * facteurHorizon;

  const montantsDormance = {
    legere: clients.filter(c => c.derniereTransactionJours > 30 && c.derniereTransactionJours <= 60)
      .reduce((sum, c) => sum + c.encoursCreditFCFA, 0),
    moyenne: clients.filter(c => c.derniereTransactionJours > 60 && c.derniereTransactionJours <= 180)
      .reduce((sum, c) => sum + c.encoursCreditFCFA, 0),
    totale: clients.filter(c => c.derniereTransactionJours > 180)
      .reduce((sum, c) => sum + c.encoursCreditFCFA, 0)
  };

  // ZONE 2: Entonnoir de Dormance
  const funnelData = [
    { name: 'Actifs', value: clients.filter(c => c.derniereTransactionJours <= 30).length, fill: '#22c55e' },
    { name: 'Baisse d\'activité', value: clients.filter(c => c.derniereTransactionJours > 30 && c.derniereTransactionJours <= 90).length, fill: '#fbbf24' },
    { name: 'Dormants', value: clients.filter(c => c.derniereTransactionJours > 90).length, fill: '#ef4444' }
  ];

  // Facteurs IA
  const facteursDormance = [
    { facteur: 'Multi-bancarisé', prevalence: 38, clients: 1140 },
    { facteur: 'Déception UX/Service', prevalence: 27, clients: 810 },
    { facteur: 'Produit inadapté', prevalence: 19, clients: 570 },
    { facteur: 'Migration vers Mobile Money', prevalence: 11, clients: 330 },
    { facteur: 'Autres raisons', prevalence: 5, clients: 150 }
  ];

  // Corrélation Dormance → Churn
  const dormants90Plus = clients.filter(c => c.derniereTransactionJours > 90).length;
  const dormantsPuisChurn = clients.filter(c => 
    c.derniereTransactionJours > 90 && c.scoreChurn > 85
  ).length;
  const tauxConversion = dormants90Plus > 0 ? 
    ((dormantsPuisChurn / dormants90Plus) * 100).toFixed(0) : 0;

  // ZONE 3: Réactivation - Quick Wins
  const quickWins = clients
    .filter(c => c.scoreDormance > 60 && c.scoreDormance < 80)
    .map(c => ({
      ...c,
      potentielReactivation: Math.min(95, 100 - c.scoreDormance + (c.ancienneteAnnees * 5)),
      actionSuggeree: c.segment === 'Entreprises' ? 'Appel commercial urgence' :
                      c.segment === 'Salariés' ? 'Offre Cashback 10 000 FCFA' :
                      'Push Notif App + Bonus'
    }))
    .sort((a, b) => b.potentielReactivation - a.potentielReactivation)
    .slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Moon className="w-8 h-8 text-orange-600" />
          <h1 style={{ color: '#201b54' }}>Dormance Analytics - L'Argent qui Dort</h1>
        </div>
        <p className="text-gray-500">
          Analyse des fonds immobilisés et inactivité client (Horizon: {horizon} jours)
        </p>
      </div>

      {/* ZONE 1: Le Coût de la Dormance */}
      <div className="space-y-4">
        <h2 className="flex items-center gap-2" style={{ color: '#201b54' }}>
          <DollarSign className="w-6 h-6" />
          Zone 1 - Le Coût de la Dormance
        </h2>

        {/* KPI Principal - Le Chiffre Choc */}
        <div className="p-8 bg-gradient-to-br from-orange-50 via-yellow-50 to-red-50 border-2 rounded-2xl" style={{ borderColor: '#f97316' }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-orange-600 uppercase tracking-wide mb-2">
                💰 MONTANTS IMMOBILISÉS - LE CHIFFRE CHOC
              </p>
              <div className="flex items-baseline gap-3">
                <span className="text-6xl" style={{ color: '#201b54' }}>
                  {(montantsImmobilises / 1000000000).toFixed(1)}
                </span>
                <span className="text-2xl text-gray-600">Milliards FCFA</span>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Argent dormant sur comptes inactifs - Potentiel de réactivation immense
              </p>
            </div>
            <div className="text-right">
              <div className="p-4 bg-white rounded-xl shadow-lg">
                <p className="text-xs text-gray-500 mb-1">Horizon temporel</p>
                <p className="text-2xl" style={{ color: '#cca026' }}>{horizon} jours</p>
              </div>
            </div>
          </div>
        </div>

        {/* Jauges de Sévérité */}
        <div className="grid grid-cols-3 gap-4">
          {/* Dormance Légère (30j) */}
          <div className="p-6 bg-white border-2 border-yellow-200 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-yellow-600 uppercase tracking-wide">Dormance Légère</p>
                <p className="text-sm text-gray-500">30-60 jours</p>
              </div>
              <div className="p-2 bg-yellow-100 rounded-lg">
                <AlertCircle className="w-5 h-5 text-yellow-600" />
              </div>
            </div>
            <div className="mb-3">
              <p className="text-3xl text-yellow-600 mb-1">{Math.floor(dormance30j)}</p>
              <p className="text-xs text-gray-500">Clients concernés</p>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-yellow-500 rounded-full" style={{ width: '35%' }} />
            </div>
            <p className="text-xs text-gray-600">{formatFCFA(montantsDormance.legere, true)} immobilisés</p>
          </div>

          {/* Dormance Moyenne (90j) */}
          <div className="p-6 bg-white border-2 border-orange-200 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-orange-600 uppercase tracking-wide">Dormance Moyenne</p>
                <p className="text-sm text-gray-500">60-180 jours</p>
              </div>
              <div className="p-2 bg-orange-100 rounded-lg">
                <TrendingDown className="w-5 h-5 text-orange-600" />
              </div>
            </div>
            <div className="mb-3">
              <p className="text-3xl text-orange-600 mb-1">{Math.floor(dormance90j)}</p>
              <p className="text-xs text-gray-500">Clients concernés</p>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-orange-500 rounded-full" style={{ width: '60%' }} />
            </div>
            <p className="text-xs text-gray-600">{formatFCFA(montantsDormance.moyenne, true)} immobilisés</p>
          </div>

          {/* Dormance Totale (180j+) */}
          <div className="p-6 bg-white border-2 border-red-200 rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-red-600 uppercase tracking-wide">Dormance Totale</p>
                <p className="text-sm text-gray-500">&gt; 180 jours</p>
              </div>
              <div className="p-2 bg-red-100 rounded-lg">
                <Moon className="w-5 h-5 text-red-600" />
              </div>
            </div>
            <div className="mb-3">
              <p className="text-3xl text-red-600 mb-1">{Math.floor(dormanceTotale)}</p>
              <p className="text-xs text-gray-500">Clients concernés</p>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
              <div className="h-full bg-red-600 rounded-full" style={{ width: '85%' }} />
            </div>
            <p className="text-xs text-gray-600">{formatFCFA(montantsDormance.totale, true)} immobilisés</p>
          </div>
        </div>
      </div>

      {/* ZONE 2: Analyse des Causes */}
      <div className="space-y-4">
        <h2 className="flex items-center gap-2" style={{ color: '#201b54' }}>
          <Target className="w-6 h-6" />
          Zone 2 - Analyse des Causes
        </h2>

        <div className="grid grid-cols-2 gap-6">
          {/* Entonnoir de Dormance */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="mb-4" style={{ color: '#201b54' }}>
              Entonnoir de Dormance
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Passage de "Actif" → "Baisse d'activité" → "Dormant"
            </p>
            
            <ResponsiveContainer width="100%" height={300}>
              <FunnelChart>
                <Tooltip />
                <Funnel
                  dataKey="value"
                  data={funnelData}
                  isAnimationActive
                >
                  <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
                  <LabelList position="center" fill="#fff" stroke="none" dataKey="value" />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>

            <div className="mt-6 grid grid-cols-3 gap-2">
              {funnelData.map((item, idx) => (
                <div key={idx} className="p-3 rounded-lg" style={{ backgroundColor: `${item.fill}15` }}>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                    <p className="text-xs text-gray-600">{item.name}</p>
                  </div>
                  <p className="text-lg" style={{ color: item.fill }}>{item.value.toLocaleString('fr-FR')}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Facteurs IA + Corrélation */}
          <div className="space-y-4">
            {/* Facteurs */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <h3 className="mb-4" style={{ color: '#201b54' }}>
                Facteurs de Dormance (IA)
              </h3>
              <div className="space-y-3">
                {facteursDormance.map((item, idx) => (
                  <div 
                    key={idx}
                    className="px-4 py-3 rounded-lg border hover:shadow-md transition-shadow cursor-pointer"
                    style={{ 
                      backgroundColor: idx === 0 ? '#fef3c7' : 
                                     idx === 1 ? '#fee2e2' : '#f3f4f6',
                      borderColor: idx === 0 ? '#fbbf24' : 
                                  idx === 1 ? '#f87171' : '#d1d5db'
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm" style={{ color: '#201b54' }}>
                        {item.facteur}
                      </span>
                      <span className="text-sm font-bold text-orange-700">
                        {item.prevalence}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">{item.clients.toLocaleString('fr-FR')} clients</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Corrélation */}
            <div className="p-6 bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-300 rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <AlertCircle className="w-6 h-6 text-red-600" />
                <h4 className="text-red-900">Corrélation Critique</h4>
              </div>
              <p className="text-sm text-gray-700 mb-4">
                Dormance → Churn définitif
              </p>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-5xl text-red-700">{tauxConversion}%</span>
                <span className="text-sm text-gray-600">des dormants &gt; 90j</span>
              </div>
              <p className="text-xs text-red-800 mt-3">
                ⚠️ <strong>finissent en Churn définitif</strong> - Action urgente requise
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ZONE 3: Réactivation - Quick Wins */}
      <div className="space-y-4">
        <h2 className="flex items-center gap-2" style={{ color: '#201b54' }}>
          <Zap className="w-6 h-6" style={{ color: '#cca026' }} />
          Zone 3 - Cibles Réactivation (Quick Wins)
        </h2>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 style={{ color: '#201b54' }}>Clients à Fort Potentiel de Réactivation</h3>
              <p className="text-sm text-gray-500">Score IA basé sur ancienneté + niveau d'inactivité</p>
            </div>
            <button 
              className="px-6 py-3 rounded-xl text-white hover:opacity-90 transition-opacity"
              style={{ backgroundColor: '#22c55e' }}
            >
              Lancer campagne massive
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ backgroundColor: '#F4F6F9' }}>
                  <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Client</th>
                  <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Potentiel</th>
                  <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Jours Inactif</th>
                  <th className="text-right py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Valeur</th>
                  <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Action Suggérée IA</th>
                  <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Go</th>
                </tr>
              </thead>
              <tbody>
                {quickWins.map((client, idx) => (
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
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-bold text-green-700">
                          {client.potentielReactivation}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs px-2 py-1 rounded ${
                        client.derniereTransactionJours > 90 ? 'bg-red-100 text-red-700' :
                        'bg-orange-100 text-orange-700'
                      }`}>
                        {client.derniereTransactionJours}j
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-sm">
                      {formatFCFA(client.encoursCreditFCFA, true)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4" style={{ color: '#cca026' }} />
                        <span className="text-xs">{client.actionSuggeree}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectClient(client);
                        }}
                        className="text-xs px-4 py-2 rounded-lg text-white hover:opacity-90"
                        style={{ backgroundColor: '#cca026' }}
                      >
                        Activer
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
