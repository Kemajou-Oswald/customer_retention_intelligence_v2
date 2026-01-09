import { Moon, DollarSign, Target, TrendingUp, Users, CheckCircle, Filter, ChevronDown, Activity, Settings, CheckSquare, Square, AlertOctagon } from 'lucide-react';
import { Client, formatFCFA, formatNumber, calculatePriorityScore, getPriorityBadge } from '../data/clientsData';
import { useTimeHorizon } from '../context/TimeHorizonContext';
import { DataSourceInfo } from './DataSourceInfo';
import { useState, useMemo } from 'react';
import { ResponsiveContainer, FunnelChart, Funnel, LabelList, Tooltip, RadarChart, PolarGrid, PolarAngleAxis, Radar, Legend, PieChart, Pie, Cell } from 'recharts';
import React from 'react';

interface DormanceIntelligenceProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
  onLaunchReactivation: (clientIds: string[]) => void;
}

type SegmentFilter = 'tous' | 'Salariés' | 'Indépendants' | 'Entreprises';

// Composant Jauge (Speedometer) - VERSION CORRIGÉE
function SpeedometerGauge({ score, label }: { score: number; label: string }) {
  const getColor = (score: number) => {
    if (score > 70) return '#ef4444';
    if (score > 40) return '#f97316';
    return '#22c55e';
  };

  const rotation = (score / 100) * 180 - 90;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-40 h-24">
        <svg viewBox="0 0 200 120" className="w-full h-full">
          {/* Arc de fond */}
          <path
            d="M 20 90 A 80 80 0 0 1 180 90"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="20"
            strokeLinecap="round"
          />
          {/* Arc coloré */}
          <path
            d="M 20 90 A 80 80 0 0 1 180 90"
            fill="none"
            stroke={getColor(score)}
            strokeWidth="20"
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 251.2} 251.2`}
          />
          {/* Aiguille */}
          <g transform={`rotate(${rotation} 100 90)`}>
            <line x1="100" y1="90" x2="100" y2="30" stroke="#201b54" strokeWidth="3" />
            <circle cx="100" cy="90" r="6" fill="#201b54" />
          </g>
        </svg>
        {/* Score EN DESSOUS de la jauge (pas de superposition) */}
      </div>
      <div className="text-center mt-2">
        <p className="text-3xl" style={{ color: '#201b54' }}>{score}%</p>
        <p className="text-sm text-gray-600 mt-1">{label}</p>
      </div>
    </div>
  );
}

export function DormanceIntelligence({ clients, onSelectClient, onLaunchReactivation }: DormanceIntelligenceProps) {
  const { horizon } = useTimeHorizon();
  const [segmentFilter, setSegmentFilter] = useState<SegmentFilter>('tous');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedClients, setSelectedClients] = useState<Set<string>>(new Set());
  
  // Paramètres réglables
  const [seuilDormanceSevere, setSeuilDormanceSevere] = useState(180);
  const [seuilDormanceMoyenne, setSeuilDormanceMoyenne] = useState(90);

  const facteurHorizon = horizon / 30;

  // Filtrage des clients selon le segment
  const getFilteredClients = () => {
    if (segmentFilter === 'tous') return clients;
    if (segmentFilter === 'Entreprises') return clients.filter(c => c.type === 'Entreprise');
    return clients.filter(c => c.segment === segmentFilter);
  };

  const filteredClients = getFilteredClients();

  // ZONE A: Volumétrie - Ajustée selon l'horizon
  const seuilDormance = horizon === 30 ? 60 : horizon === 60 ? 55 : 50;
  
  const montantsImmobilises = filteredClients
    .filter(c => c.scoreDormance > seuilDormance)
    .reduce((sum, c) => sum + c.encoursCreditFCFA, 0) * (1 + (facteurHorizon - 1) * 0.1);

  // CORRECTION COHÉRENCE : Segmentation dormance ALIGNÉE avec le funnel
  // Actifs : <= 30 jours
  // Inactifs partiels : 31-90 jours
  // Dormants sévères : > 90 jours
  const clientsActifs = filteredClients.filter(c => c.derniereTransactionJours <= 30).length;
  const clientsInactifsPartiels = filteredClients.filter(c => c.derniereTransactionJours > 30 && c.derniereTransactionJours <= 90).length;
  const clientsDormantsSeveres = filteredClients.filter(c => c.derniereTransactionJours > 90).length;
  
  // Sous-segmentation pour plus de détails
  const dormanceLegere = filteredClients.filter(c => c.derniereTransactionJours > 30 && c.derniereTransactionJours <= 90).length;
  const dormanceMoyenne = filteredClients.filter(c => c.derniereTransactionJours > 90 && c.derniereTransactionJours <= 180).length;
  const dormanceSevere = filteredClients.filter(c => c.derniereTransactionJours > 180).length;

  const tauxDormanceLegere = ((dormanceLegere / filteredClients.length) * 100).toFixed(1);
  const tauxDormanceMoyenne = ((dormanceMoyenne / filteredClients.length) * 100).toFixed(1);
  const tauxDormanceSevere = ((dormanceSevere / filteredClients.length) * 100).toFixed(1);

  // Scores moyens pour les jauges
  const scoreDormanceMoyen = (filteredClients.reduce((sum, c) => sum + c.scoreDormance, 0) / filteredClients.length).toFixed(0);
  const scoreReactivabilite = (100 - parseFloat(scoreDormanceMoyen)).toFixed(0);

  const funnelData = [
    { 
      name: 'Actifs', 
      value: clientsActifs,
      fill: '#22c55e'
    },
    { 
      name: 'Inactifs partiels', 
      value: clientsInactifsPartiels,
      fill: '#fbbf24'
    },
    { 
      name: 'Dormants sévères', 
      value: clientsDormantsSeveres,
      fill: '#ef4444'
    }
  ];

  // Taux de rétention par segment
  const tauxRetention = [
    {
      segment: 'Salariés',
      taux: ((clients.filter(c => c.segment === 'Salariés' && c.scoreDormance < 60).length / 
              clients.filter(c => c.segment === 'Salariés').length) * 100).toFixed(1),
      count: clients.filter(c => c.segment === 'Salariés' && c.scoreDormance < 60).length
    },
    {
      segment: 'Indépendants',
      taux: ((clients.filter(c => c.segment === 'Indépendants' && c.scoreDormance < 60).length / 
              clients.filter(c => c.segment === 'Indépendants').length) * 100).toFixed(1),
      count: clients.filter(c => c.segment === 'Indépendants' && c.scoreDormance < 60).length
    },
    {
      segment: 'Entreprises',
      taux: ((clients.filter(c => c.type === 'Entreprise' && c.scoreDormance < 60).length / 
              clients.filter(c => c.type === 'Entreprise').length) * 100).toFixed(1),
      count: clients.filter(c => c.type === 'Entreprise' && c.scoreDormance < 60).length
    }
  ].sort((a, b) => Number(b.taux) - Number(a.taux));

  const totalDormants = filteredClients.filter(c => c.derniereTransactionJours > 60).length;
  const fonctionnaires = filteredClients.filter(c => 
    c.segment === 'Salariés' && c.derniereTransactionJours > 60
  ).length;
  const pctFonctionnaires = totalDormants > 0 ? ((fonctionnaires / totalDormants) * 100).toFixed(0) : 0;

  // Intersection Churn + Dormance (Effets Conjugués)
  const clientsChurnEtDormance = clients.filter(c => c.scoreChurn > 70 && c.scoreDormance > 70);
  const clientsSeulementChurn = clients.filter(c => c.scoreChurn > 70 && c.scoreDormance <= 70);
  const clientsSeulementDormance = clients.filter(c => c.scoreChurn <= 70 && c.scoreDormance > 70);

  // ZONE B: Causes & Réactivation avec données filtrées
  const causesRadar = segmentFilter === 'tous' ? [
    { cause: 'Frais élevés', score: 75, fullMark: 100 },
    { cause: 'Distance agence', score: 45, fullMark: 100 },
    { cause: 'Pas d\'app mobile', score: 82, fullMark: 100 },
    { cause: 'Service lent', score: 58, fullMark: 100 },
    { cause: 'Concurrence MM', score: 68, fullMark: 100 }
  ] : segmentFilter === 'Salariés' ? [
    { cause: 'Frais élevés', score: 82, fullMark: 100 },
    { cause: 'Distance agence', score: 35, fullMark: 100 },
    { cause: 'Pas d\'app mobile', score: 88, fullMark: 100 },
    { cause: 'Service lent', score: 62, fullMark: 100 },
    { cause: 'Concurrence MM', score: 45, fullMark: 100 }
  ] : segmentFilter === 'Indépendants' ? [
    { cause: 'Frais élevés', score: 90, fullMark: 100 },
    { cause: 'Distance agence', score: 72, fullMark: 100 },
    { cause: 'Pas d\'app mobile', score: 55, fullMark: 100 },
    { cause: 'Service lent', score: 48, fullMark: 100 },
    { cause: 'Concurrence MM', score: 85, fullMark: 100 }
  ] : [
    { cause: 'Frais élevés', score: 65, fullMark: 100 },
    { cause: 'Distance agence', score: 28, fullMark: 100 },
    { cause: 'Pas d\'app mobile', score: 92, fullMark: 100 },
    { cause: 'Service lent', score: 78, fullMark: 100 },
    { cause: 'Concurrence MM', score: 38, fullMark: 100 }
  ];

  // Quick Wins avec filtrage
  const quickWins = useMemo(() => {
    return filteredClients
      .filter(c => c.scoreDormance > 60 && c.scoreDormance < 80)
      .map(c => ({
        ...c,
        potentiel: Math.min(95, 100 - c.scoreDormance + (c.ancienneteAnnees * 5)),
        action: c.type === 'Entreprise' ? 'Visite commerciale + Offre taux' :
                c.segment === 'Salariés' ? 'Campagne Bulk SMS Cashback 10k' :
                'Push App + Bonus 5k FCFA',
        montantReactivable: c.revenuMensuelFCFA * 6 + c.encoursCreditFCFA * 0.05
      }))
      .sort((a, b) => b.montantReactivable - a.montantReactivable)
      .slice(0, 15);
  }, [filteredClients]);

  // Actions avec fort impact
  const quickActions = [
    { 
      action: 'Campagne Bulk SMS + Bonus', 
      impact: segmentFilter === 'tous' ? 72 : segmentFilter === 'Salariés' ? 78 : segmentFilter === 'Indépendants' ? 68 : 65,
      cout: 25,
      applicableA: 'Dormance légère'
    },
    { 
      action: 'Réduction frais 20%', 
      impact: segmentFilter === 'tous' ? 85 : segmentFilter === 'Salariés' ? 88 : segmentFilter === 'Indépendants' ? 92 : 75,
      cout: 0,
      applicableA: 'Tous dormants'
    },
    { 
      action: 'Appel conseiller', 
      impact: segmentFilter === 'tous' ? 68 : segmentFilter === 'Salariés' ? 65 : segmentFilter === 'Indépendants' ? 70 : 82,
      cout: 150,
      applicableA: 'Entreprises surtout'
    },
    { 
      action: 'App mobile améliorée', 
      impact: segmentFilter === 'tous' ? 78 : segmentFilter === 'Salariés' ? 85 : segmentFilter === 'Indépendants' ? 62 : 88,
      cout: 0,
      applicableA: 'Investissement global'
    }
  ].sort((a, b) => b.impact - a.impact);

  // Gestion de la sélection multiple
  const toggleClientSelection = (clientId: string) => {
    const newSelection = new Set(selectedClients);
    if (newSelection.has(clientId)) {
      newSelection.delete(clientId);
    } else {
      newSelection.add(clientId);
    }
    setSelectedClients(newSelection);
  };

  const toggleAllClients = () => {
    if (selectedClients.size === quickWins.length) {
      setSelectedClients(new Set());
    } else {
      setSelectedClients(new Set(quickWins.map(c => c.id)));
    }
  };

  const handleMassiveReactivation = () => {
    const clientIds = Array.from(selectedClients);
    onLaunchReactivation(clientIds);
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Moon className="w-8 h-8 text-orange-600" />
            <h1 style={{ color: '#201b54' }}>Dormance Intelligence - Analyse Post-Traitement</h1>
          </div>
          <p className="text-gray-500">
            Fonds immobilisés + Analyse causale + Réactivation ciblée (Horizon: {horizon} jours)
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span>Paramètres Dormance</span>
          </button>
          <DataSourceInfo horizon={horizon} />
        </div>
      </div>

      {/* Panneau de paramètres */}
      {showSettings && (
        <div className="bg-white border-2 rounded-xl p-6" style={{ borderColor: '#cca026' }}>
          <h3 className="mb-4" style={{ color: '#201b54' }}>Réglage des Seuils de Dormance</h3>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm mb-2" style={{ color: '#201b54' }}>
                Seuil Dormance Sévère : <strong>{seuilDormanceSevere} jours</strong>
              </label>
              <input
                type="range"
                min="120"
                max="365"
                step="30"
                value={seuilDormanceSevere}
                onChange={(e) => setSeuilDormanceSevere(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                style={{ background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${(seuilDormanceSevere - 120) / 245 * 100}%, #e5e7eb ${(seuilDormanceSevere - 120) / 245 * 100}%, #e5e7eb 100%)` }}
              />
              <p className="text-xs text-gray-500 mt-1">
                Clients inactifs plus de {seuilDormanceSevere} jours sont en dormance sévère
              </p>
            </div>
            
            <div>
              <label className="block text-sm mb-2" style={{ color: '#201b54' }}>
                Seuil Dormance Moyenne : <strong>{seuilDormanceMoyenne} jours</strong>
              </label>
              <input
                type="range"
                min="30"
                max="180"
                step="15"
                value={seuilDormanceMoyenne}
                onChange={(e) => setSeuilDormanceMoyenne(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                style={{ background: `linear-gradient(to right, #f97316 0%, #f97316 ${(seuilDormanceMoyenne - 30) / 150 * 100}%, #e5e7eb ${(seuilDormanceMoyenne - 30) / 150 * 100}%, #e5e7eb 100%)` }}
              />
              <p className="text-xs text-gray-500 mt-1">
                Clients inactifs entre {seuilDormanceMoyenne} et {seuilDormanceSevere} jours
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Filtre Global de Segment */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-500" />
            <p className="text-sm" style={{ color: '#201b54' }}>Filtrer par segment:</p>
          </div>
          <div className="flex gap-2">
            {(['tous', 'Salariés', 'Indépendants', 'Entreprises'] as SegmentFilter[]).map(seg => (
              <button
                key={seg}
                onClick={() => setSegmentFilter(seg)}
                className={`px-4 py-2 rounded-lg text-sm transition-all ${
                  segmentFilter === seg ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                style={segmentFilter === seg ? { backgroundColor: '#cca026' } : {}}
              >
                {seg === 'tous' ? 'Tous segments' : seg}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-3">
          {segmentFilter === 'tous' 
            ? 'Vue consolidée de tous les segments'
            : `Analyse spécifique du segment ${segmentFilter} - Les données ci-dessous sont filtrées`}
        </p>
      </div>

      {/* Jauges de Risque Post-Analyse */}
      <div className="bg-gradient-to-br from-orange-50 to-yellow-50 border-2 rounded-xl p-6" style={{ borderColor: '#f97316' }}>
        <h2 className="mb-6" style={{ color: '#201b54' }}>Jauges de Risque - État Actuel</h2>
        <div className="grid grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-200 text-center">
            <SpeedometerGauge score={parseInt(scoreDormanceMoyen)} label="Score Dormance Moyen" />
            <p className="text-xs text-gray-500 mt-3">
              Score moyen de dormance sur {filteredClients.length} clients analysés
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 border border-gray-200 text-center">
            <SpeedometerGauge score={parseInt(scoreReactivabilite)} label="Potentiel Réactivation" />
            <p className="text-xs text-gray-500 mt-3">
              Taux de réactivation potentiel basé sur l'historique
            </p>
          </div>
          
          <div className="bg-white rounded-xl p-6 border border-gray-200 text-center">
            <SpeedometerGauge score={parseFloat(tauxDormanceSevere) * 10} label="Criticité Sévère" />
            <p className="text-xs text-gray-500 mt-3">
              {dormanceSevere} clients en dormance critique (&gt;{seuilDormanceSevere}j)
            </p>
          </div>
        </div>
      </div>

      {/* Matrice d'Intersection (Effets Conjugués) */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h2 className="mb-4" style={{ color: '#201b54' }}>Matrice des Effets Conjugués - Churn x Dormance</h2>
        <p className="text-sm text-gray-600 mb-6">
          Identification des clients cumulant les deux risques (les plus critiques pour la banque)
        </p>
        
        <div className="grid grid-cols-2 gap-6">
          <div className="relative h-96">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[
                    { name: 'Churn + Dormance', value: clientsChurnEtDormance.length, fill: '#dc2626' },
                    { name: 'Seulement Churn', value: clientsSeulementChurn.length, fill: '#f97316' },
                    { name: 'Seulement Dormance', value: clientsSeulementDormance.length, fill: '#fbbf24' },
                    { name: 'Risque Faible', value: clients.length - clientsChurnEtDormance.length - clientsSeulementChurn.length - clientsSeulementDormance.length, fill: '#22c55e' }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {[0, 1, 2, 3].map((entry, index) => (
                    <Cell key={`cell-${index}`} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <p className="text-4xl" style={{ color: '#dc2626' }}>{clientsChurnEtDormance.length}</p>
                <p className="text-xs text-gray-500">Risque Double</p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-red-50 border-2 border-red-200 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <AlertOctagon className="w-6 h-6 text-red-600" />
                <h3 className="text-red-900">Clients à Risque Double</h3>
              </div>
              <p className="text-3xl text-red-700 mb-2">{clientsChurnEtDormance.length}</p>
              <p className="text-sm text-red-700">
                Clients cumulant churn élevé (&gt;70%) ET dormance élevée (&gt;70%)
              </p>
              <div className="mt-3 p-3 bg-white rounded-lg">
                <p className="text-xs text-gray-600">Perte potentielle estimée</p>
                <p className="text-lg text-red-700">
                  {formatFCFA(clientsChurnEtDormance.reduce((sum, c) => sum + c.revenuMensuelFCFA * 12, 0))}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">Seulement Churn</p>
                <p className="text-2xl text-orange-700">{clientsSeulementChurn.length}</p>
              </div>
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-gray-600 mb-1">Seulement Dormance</p>
                <p className="text-2xl text-yellow-700">{clientsSeulementDormance.length}</p>
              </div>
            </div>

            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-xs text-gray-600 mb-1">Risque Faible (Clients Sains)</p>
              <p className="text-2xl text-green-700">
                {clients.length - clientsChurnEtDormance.length - clientsSeulementChurn.length - clientsSeulementDormance.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ZONE A: Volumétrie */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <DollarSign className="w-6 h-6" style={{ color: '#201b54' }} />
          <h2 style={{ color: '#201b54' }}>Zone A - Volumétrie (Le Chiffre Choc)</h2>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Le Gros Chiffre */}
          <div className="col-span-2 p-8 bg-gradient-to-br from-orange-50 via-yellow-50 to-red-50 border-2 rounded-2xl" style={{ borderColor: '#f97316' }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm text-orange-600 uppercase tracking-wide mb-3">
                  MONTANTS IMMOBILISÉS {segmentFilter !== 'tous' && `(${segmentFilter})`}
                </p>
                <div className="flex items-baseline gap-3 mb-4">
                  <span className="text-7xl" style={{ color: '#201b54' }}>
                    {(montantsImmobilises / 1000000000).toFixed(2)}
                  </span>
                  <span className="text-3xl text-gray-600">Milliards FCFA</span>
                </div>
                <p className="text-sm text-gray-700 mb-4">
                  Argent dormant sur comptes inactifs - Potentiel de réactivation immense
                </p>
                <div className="flex items-center gap-3">
                  <div className="px-4 py-2 bg-white rounded-lg shadow-sm">
                    <p className="text-xs text-gray-500">Clients dormants</p>
                    <p className="text-xl" style={{ color: '#201b54' }}>
                      {totalDormants.toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <div className="px-4 py-2 bg-white rounded-lg shadow-sm">
                    <p className="text-xs text-gray-500">Moyenne/client</p>
                    <p className="text-xl" style={{ color: '#201b54' }}>
                      {formatFCFA(totalDormants > 0 ? montantsImmobilises / totalDormants : 0, true)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Insight Card */}
            {segmentFilter === 'tous' && (
              <div className="p-4 bg-white rounded-xl shadow-md border-l-4 border-orange-600">
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-orange-600 mt-0.5" />
                  <div>
                    <p className="text-sm mb-2" style={{ color: '#201b54' }}>
                      <strong>Insight Segment:</strong> Les fonctionnaires représentent {pctFonctionnaires}% de la dormance ce trimestre
                    </p>
                    <p className="text-xs text-gray-700">
                      {fonctionnaires.toLocaleString('fr-FR')} salariés du secteur public en inactivité - Cause: multi-bancarisation + digitalisation faible
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Entonnoir */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <h3 className="mb-4" style={{ color: '#201b54' }}>
              Entonnoir de Dormance
            </h3>
            <ResponsiveContainer width="100%" height={280}>
              <FunnelChart>
                <Tooltip formatter={(value: any) => [value.toLocaleString('fr-FR'), 'Clients']} />
                <Funnel
                  dataKey="value"
                  data={funnelData}
                  isAnimationActive
                >
                  <LabelList position="right" fill="#000" stroke="none" dataKey="name" />
                  <LabelList position="center" fill="#fff" stroke="none" dataKey="value" style={{ fontSize: '14px', fontWeight: 'bold' }} />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>

            <div className="mt-4 space-y-2">
              {funnelData.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: `${item.fill}15` }}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }} />
                    <span className="text-xs">{item.name}</span>
                  </div>
                  <span className="text-xs">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Causes (Radar) */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="mb-4" style={{ color: '#201b54' }}>Zone B - Causes Principales</h2>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={causesRadar}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="cause" tick={{ fontSize: 11, fill: '#6b7280' }} />
              <Radar name="Impact" dataKey="score" stroke="#f97316" fill="#f97316" fillOpacity={0.6} />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
          <p className="text-xs text-gray-500 text-center mt-2">
            Score d'impact par cause (100 = Impact maximal)
          </p>
        </div>

        {/* Actions Prioritaires */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="mb-4" style={{ color: '#201b54' }}>Actions Recommandées - Impact Estimé</h2>
          <div className="space-y-3">
            {quickActions.map((action, idx) => (
              <div key={idx} className="p-3 border border-gray-200 rounded-lg hover:border-[#cca026] transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm" style={{ color: '#201b54' }}>{action.action}</p>
                  <span className="text-sm px-2 py-1 rounded bg-green-100 text-green-700">
                    {action.impact}% impact
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <span>Coût: {action.cout > 0 ? `${action.cout} FCFA/client` : 'Investissement'}</span>
                  <span>{action.applicableA}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tableau Quick Wins avec Bulk Operations */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 style={{ color: '#201b54' }}>Quick Wins - Clients Réactivables (Scoring Pondéré)</h2>
          {selectedClients.size > 0 && (
            <div className="flex items-center gap-3 px-4 py-2 bg-[#cca026] text-white rounded-lg">
              <span className="text-sm">{selectedClients.size} client{selectedClients.size > 1 ? 's' : ''} sélectionné{selectedClients.size > 1 ? 's' : ''}</span>
              <div className="flex gap-2">
                <button 
                  onClick={handleMassiveReactivation}
                  className="px-3 py-1 bg-white text-[#201b54] rounded text-sm hover:bg-gray-100 transition-colors"
                >
                  Campagne Bulk SMS
                </button>
                <button className="px-3 py-1 bg-white text-[#201b54] rounded text-sm hover:bg-gray-100 transition-colors">
                  Planifier Appel
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">
                  <button onClick={toggleAllClients} className="flex items-center gap-2">
                    {selectedClients.size === quickWins.length ? (
                      <CheckSquare className="w-4 h-4" style={{ color: '#cca026' }} />
                    ) : (
                      <Square className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </th>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Client</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Dormance</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Potentiel Réact.</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Montant Réactivable</th>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Action Recommandée</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Détails</th>
              </tr>
            </thead>
            <tbody>
              {quickWins.map((client, idx) => (
                <tr
                  key={client.id}
                  className={`border-b border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}
                >
                  <td className="py-3 px-4">
                    <button onClick={() => toggleClientSelection(client.id)}>
                      {selectedClients.has(client.id) ? (
                        <CheckSquare className="w-5 h-5" style={{ color: '#cca026' }} />
                      ) : (
                        <Square className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                  </td>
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
                    <span className="text-sm px-3 py-1 rounded bg-orange-100 text-orange-700">
                      {client.scoreDormance}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-sm px-3 py-1 rounded bg-green-100 text-green-700">
                      {client.potentiel}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <p className="text-sm text-green-700">{formatFCFA(client.montantReactivable)}</p>
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-xs text-gray-700">{client.action}</p>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => onSelectClient(client)}
                      className="px-3 py-1 rounded-lg bg-[#cca026] hover:bg-[#b89022] transition-colors text-white text-xs"
                    >
                      Voir Profil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sticky Footer avec Stats */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-[#201b54] to-[#2d2768] text-white py-4 px-6 shadow-2xl z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            <span className="text-sm">Synthèse Dormance</span>
          </div>
          <div className="flex items-center gap-8">
            <div className="text-center">
              <p className="text-xs text-white/70 uppercase tracking-wide">Dormance Légère</p>
              <p className="text-2xl">{tauxDormanceLegere}%</p>
              <p className="text-xs text-white/70">{dormanceLegere} clients</p>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="text-center">
              <p className="text-xs text-white/70 uppercase tracking-wide">Dormance Moyenne</p>
              <p className="text-2xl">{tauxDormanceMoyenne}%</p>
              <p className="text-xs text-white/70">{dormanceMoyenne} clients</p>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="text-center">
              <p className="text-xs text-white/70 uppercase tracking-wide">Dormance Sévère</p>
              <p className="text-2xl text-red-400">{tauxDormanceSevere}%</p>
              <p className="text-xs text-white/70">{dormanceSevere} clients</p>
            </div>
            <div className="h-8 w-px bg-white/20" />
            <div className="text-center">
              <p className="text-xs text-white/70 uppercase tracking-wide">Total Dormants</p>
              <p className="text-2xl">{totalDormants}</p>
              <p className="text-xs text-white/70">sur {filteredClients.length} clients</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}