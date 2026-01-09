import { TrendingDown, Activity, Phone, Mail, AlertTriangle, DollarSign, Users, Target, BarChart3, Sliders, Settings, CheckSquare, Square, Eye } from 'lucide-react';
import { Client, formatFCFA, formatNumber, calculatePriorityScore, getPriorityBadge } from '../data/clientsData';
import { useTimeHorizon } from '../context/TimeHorizonContext';
import { DataSourceInfo } from './DataSourceInfo';
import { useState, useMemo } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import React from 'react';
import { ProfilClient360 } from './ProfilClient360';

interface ChurnIntelligenceProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

type ConcentrationFilter = 'tous' | 'sexe' | 'type' | 'agence';
type SimulationType = 'campagne' | 'tarifs' | 'service';

// Calcul du score critique pondéré
function calculateCriticalScore(client: Client): number {
  const probabilite = client.scoreChurn / 100;
  const valeurClient = client.revenuMensuelFCFA * 12 + client.encoursCreditFCFA * 0.1; // Valeur annuelle estimée
  return probabilite * valeurClient;
}

export function ChurnIntelligence({ clients, onSelectClient }: ChurnIntelligenceProps) {
  const { horizon } = useTimeHorizon();
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [concentrationFilter, setConcentrationFilter] = useState<ConcentrationFilter>('tous');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedClients, setSelectedClients] = useState<Set<string>>(new Set());
  
  // Paramètres réglables
  const [seuilRisqueEleve, setSeuilRisqueEleve] = useState(80);
  const [seuilRisqueMoyen, setSeuilRisqueMoyen] = useState(50);
  
  // Simulation
  const [simulationType, setSimulationType] = useState<SimulationType>('campagne');
  const [frequenceContact, setFrequenceContact] = useState(2);
  const [reductionFrais, setReductionFrais] = useState(0);
  const [ameliorationService, setAmeliorationService] = useState(0);

  const facteurHorizon = horizon / 30;

  // KPIs PRINCIPAUX - Ajustés selon l'horizon et les seuils paramétrables
  const clientsRisqueEleve = clients.filter(c => c.scoreChurn > seuilRisqueEleve);
  const clientsRisqueMoyen = clients.filter(c => c.scoreChurn > seuilRisqueMoyen && c.scoreChurn <= seuilRisqueEleve);
  const clientsRisqueFaible = clients.filter(c => c.scoreChurn <= seuilRisqueMoyen);
  
  const montantRisque = clientsRisqueEleve.reduce((sum, c) => sum + c.encoursCreditFCFA, 0);
  
  const revenuMensuelRisque = clientsRisqueEleve.reduce((sum, c) => sum + c.revenuMensuelFCFA, 0) * facteurHorizon;

  const tauxChurnGlobal = ((clientsRisqueEleve.length / clients.length) * 100 * (1 + (facteurHorizon - 1) * 0.15)).toFixed(1);

  // Évolution avec cause principale
  const evolutionChurn = [
    { mois: 'Jan', annee2024: 7.2, annee2025: 8.5 },
    { mois: 'Fév', annee2024: 7.8, annee2025: 8.1 },
    { mois: 'Mar', annee2024: 8.4, annee2025: 9.3 },
    { mois: 'Avr', annee2024: 8.1, annee2025: 10.2 },
    { mois: 'Mai', annee2024: 9.3, annee2025: 9.8 },
    { mois: 'Juin', annee2024: 9.6, annee2025: 11.8 },
    { mois: 'Juil', annee2024: 10.5, annee2025: 12.3 },
    { mois: 'Août', annee2024: 10.2, annee2025: 11.5 },
    { mois: 'Sep', annee2024: 9.4, annee2025: 10.7 },
    { mois: 'Oct', annee2024: 10.3, annee2025: 11.9 },
    { mois: 'Nov', annee2024: 11.5, annee2025: 13.2 },
    { mois: 'Déc', annee2024: 13.2, annee2025: 15.7 }
  ];

  const dernierMois = evolutionChurn[evolutionChurn.length - 1];
  const avantDernierMois = evolutionChurn[evolutionChurn.length - 2];
  const evolutionPct = ((dernierMois.annee2025 - avantDernierMois.annee2025) / avantDernierMois.annee2025 * 100).toFixed(1);

  // Déterminer la cause principale (segment le plus touché)
  const segmentAnalysis = [
    { segment: 'Salariés', count: clients.filter(c => c.segment === 'Salariés' && c.scoreChurn > seuilRisqueEleve).length },
    { segment: 'Indépendants', count: clients.filter(c => c.segment === 'Indépendants' && c.scoreChurn > seuilRisqueEleve).length },
    { segment: 'PME', count: clients.filter(c => c.type === 'Entreprise' && c.scoreChurn > seuilRisqueEleve).length }
  ].sort((a, b) => b.count - a.count);
  
  const causePrincipale = segmentAnalysis[0].segment === 'PME' 
    ? 'Principalement influencé par la hausse des frais de tenue de compte chez les PME'
    : segmentAnalysis[0].segment === 'Salariés'
    ? 'Principalement influencé par l\'offre concurrentielle sur les salariés domiciliés'
    : 'Principalement influencé par la baisse d\'activité des indépendants';

  // Motifs de départ avec impact sur base totale
  const motifsDepart = [
    { motif: 'Frais bancaires élevés', clients: 1260, impactBasePct: 15.2 },
    { motif: 'Mauvais service client', clients: 840, impactBasePct: 10.1 },
    { motif: 'Offre concurrent attractive', clients: 540, impactBasePct: 6.5 },
    { motif: 'Inactivité digitale', clients: 210, impactBasePct: 2.5 },
    { motif: 'Problèmes techniques', clients: 150, impactBasePct: 1.8 }
  ].sort((a, b) => b.impactBasePct - a.impactBasePct);

  // Graphique de concentration du risque (Barres empilées)
  const getConcentrationData = () => {
    if (concentrationFilter === 'sexe') {
      const hommes = clients.filter(c => c.type !== 'Entreprise' && c.prenom);
      const femmes = clients.filter(c => c.type !== 'Entreprise' && c.prenom);
      
      return [
        {
          categorie: 'Hommes',
          'Risque >80%': Math.floor(hommes.filter(c => c.scoreChurn > 80).length * 0.6),
          'Risque 50-80%': Math.floor(hommes.filter(c => c.scoreChurn >= 50 && c.scoreChurn <= 80).length * 0.6),
          'Risque <50%': Math.floor(hommes.filter(c => c.scoreChurn < 50).length * 0.6)
        },
        {
          categorie: 'Femmes',
          'Risque >80%': Math.floor(femmes.filter(c => c.scoreChurn > 80).length * 0.4),
          'Risque 50-80%': Math.floor(femmes.filter(c => c.scoreChurn >= 50 && c.scoreChurn <= 80).length * 0.4),
          'Risque <50%': Math.floor(femmes.filter(c => c.scoreChurn < 50).length * 0.4)
        }
      ];
    } else if (concentrationFilter === 'type') {
      return [
        {
          categorie: 'Salariés',
          'Risque >80%': clients.filter(c => c.segment === 'Salariés' && c.scoreChurn > 80).length,
          'Risque 50-80%': clients.filter(c => c.segment === 'Salariés' && c.scoreChurn >= 50 && c.scoreChurn <= 80).length,
          'Risque <50%': clients.filter(c => c.segment === 'Salariés' && c.scoreChurn < 50).length
        },
        {
          categorie: 'Indépendants',
          'Risque >80%': clients.filter(c => c.segment === 'Indépendants' && c.scoreChurn > 80).length,
          'Risque 50-80%': clients.filter(c => c.segment === 'Indépendants' && c.scoreChurn >= 50 && c.scoreChurn <= 80).length,
          'Risque <50%': clients.filter(c => c.segment === 'Indépendants' && c.scoreChurn < 50).length
        },
        {
          categorie: 'PME',
          'Risque >80%': clients.filter(c => c.type === 'Entreprise' && c.scoreChurn > 80).length,
          'Risque 50-80%': clients.filter(c => c.type === 'Entreprise' && c.scoreChurn >= 50 && c.scoreChurn <= 80).length,
          'Risque <50%': clients.filter(c => c.type === 'Entreprise' && c.scoreChurn < 50).length
        }
      ];
    } else if (concentrationFilter === 'agence') {
      const topAgences = Array.from(new Set(clients.map(c => c.agence))).slice(0, 5);
      return topAgences.map(agence => ({
        categorie: agence,
        'Risque >80%': clients.filter(c => c.agence === agence && c.scoreChurn > 80).length,
        'Risque 50-80%': clients.filter(c => c.agence === agence && c.scoreChurn >= 50 && c.scoreChurn <= 80).length,
        'Risque <50%': clients.filter(c => c.agence === agence && c.scoreChurn < 50).length
      }));
    }
    
    return [
      {
        categorie: 'Risque Élevé',
        'Clients': clientsRisqueEleve.length
      },
      {
        categorie: 'Risque Moyen',
        'Clients': clientsRisqueMoyen.length
      },
      {
        categorie: 'Risque Faible',
        'Clients': clientsRisqueFaible.length
      }
    ];
  };

  // Évolution du CA à risque (PNB)
  const evolutionCArisque = evolutionChurn.map(item => ({
    mois: item.mois,
    ca2024: (revenuMensuelRisque / facteurHorizon) * (item.annee2024 / 100) / 1000000,
    ca2025: (revenuMensuelRisque / facteurHorizon) * (item.annee2025 / 100) / 1000000
  }));

  // Clients avec score critique pondéré
  const clientsRisqueDetails = useMemo(() => {
    return clients
      .filter(c => c.scoreChurn > 70)
      .map(c => ({
        ...c,
        criticalScore: calculateCriticalScore(c),
        montantRisque: c.revenuMensuelFCFA * 12 + c.encoursCreditFCFA * 0.1,
        // Facteurs positifs CORRIGÉS
        facteursPositifs: [
          c.revenuMensuelFCFA > 500000 && 'Domiciliation salaire régulière',
          c.ancienneteAnnees > 10 && 'Ancienneté > 10 ans',
          c.fluxEntrantsEvolutionPct > 10 && 'Épargne croissante',
          c.derniereTransactionJours < 7 && 'Utilisation App Mobile fréquente'
        ].filter(Boolean),
        facteursNegatifs: [
          c.derniereTransactionJours > 60 && 'Inactivité prolongée',
          c.fluxEntrantsEvolutionPct < -20 && 'Baisse revenus significative',
          c.ancienneteAnnees < 2 && 'Client récent (<2 ans)',
          c.encoursCreditFCFA > c.revenuMensuelFCFA * 24 && 'Endettement élevé'
        ].filter(Boolean)
      }))
      .sort((a, b) => b.criticalScore - a.criticalScore)
      .slice(0, 20);
  }, [clients]);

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
    if (selectedClients.size === clientsRisqueDetails.length) {
      setSelectedClients(new Set());
    } else {
      setSelectedClients(new Set(clientsRisqueDetails.map(c => c.id)));
    }
  };

  // Module de simulation - CORRECTION ROI RÉALISTE
  const calculerImpactSimulation = () => {
    let impactChurn = 0;
    let clientsSauves = 0;
    let coutCampagne = 0;

    switch (simulationType) {
      case 'campagne':
        impactChurn = -(frequenceContact * 2.5);
        clientsSauves = Math.floor(clientsRisqueEleve.length * (frequenceContact * 0.08));
        coutCampagne = clientsRisqueEleve.length * frequenceContact * 150;
        break;
      
      case 'tarifs':
        impactChurn = -(reductionFrais * 0.6);
        clientsSauves = Math.floor(clientsRisqueEleve.length * (reductionFrais * 0.015));
        coutCampagne = montantRisque * (reductionFrais / 100) * 0.2;
        break;
      
      case 'service':
        impactChurn = -(ameliorationService * 0.4);
        clientsSauves = Math.floor(clientsRisqueEleve.length * (ameliorationService * 0.01));
        coutCampagne = clientsRisqueEleve.length * ameliorationService * 50;
        break;
    }

    const nouveauTaux = Math.max(0, parseFloat(tauxChurnGlobal) + impactChurn);
    
    // Calcul du bénéfice avec valeur réaliste par client
    const valeurMoyenneClient = clientsRisqueEleve.length > 0 
      ? (revenuMensuelRisque / clientsRisqueEleve.length) * 6 // 6 mois de revenus (au lieu de 12)
      : 0;
    const beneficeEstime = clientsSauves * valeurMoyenneClient;
    
    // ROI avec bornes crédibles (-20% à 300%)
    let roiRaw = coutCampagne > 0 
      ? ((beneficeEstime - coutCampagne) / coutCampagne * 100) 
      : 0;
    
    // Appliquer les bornes réalistes
    const roi = Math.max(-20, Math.min(300, roiRaw)).toFixed(0);
    
    // Indicateur de fiabilité
    const fiabilite = clientsSauves > 10 && coutCampagne > 0 ? 'Élevée' : 
                      clientsSauves > 5 ? 'Moyenne' : 'Faible';

    return { nouveauTaux, clientsSauves, coutCampagne, beneficeEstime, roi, fiabilite };
  };

  const simulation = calculerImpactSimulation();

  return (
    <div className="space-y-6">
      {/* Header avec Source des données */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <TrendingDown className="w-8 h-8" style={{ color: '#cca026' }} />
            <h1 style={{ color: '#201b54' }}>Intelligence Churn - Analyse Pondérée</h1>
          </div>
          <p className="text-gray-500">
            Analyse explicative et prédictive du risque d'attrition avec score critique pondéré
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <Settings className="w-5 h-5" />
            <span>Paramètres Analyse</span>
          </button>
          <DataSourceInfo horizon={horizon} />
        </div>
      </div>

      {/* Panneau de paramètres */}
      {showSettings && (
        <div className="bg-white border-2 rounded-xl p-6" style={{ borderColor: '#cca026' }}>
          <h3 className="mb-4" style={{ color: '#201b54' }}>Réglage des Seuils d'Analyse</h3>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm mb-2" style={{ color: '#201b54' }}>
                Seuil Risque Élevé : <strong>{seuilRisqueEleve}%</strong>
              </label>
              <input
                type="range"
                min="60"
                max="95"
                value={seuilRisqueEleve}
                onChange={(e) => setSeuilRisqueEleve(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                style={{ background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${seuilRisqueEleve}%, #e5e7eb ${seuilRisqueEleve}%, #e5e7eb 100%)` }}
              />
              <p className="text-xs text-gray-500 mt-1">
                Clients avec score churn supérieur à ce seuil sont classés en risque élevé
              </p>
            </div>
            
            <div>
              <label className="block text-sm mb-2" style={{ color: '#201b54' }}>
                Seuil Risque Moyen : <strong>{seuilRisqueMoyen}%</strong>
              </label>
              <input
                type="range"
                min="30"
                max="70"
                value={seuilRisqueMoyen}
                onChange={(e) => setSeuilRisqueMoyen(Number(e.target.value))}
                className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                style={{ background: `linear-gradient(to right, #f97316 0%, #f97316 ${seuilRisqueMoyen}%, #e5e7eb ${seuilRisqueMoyen}%, #e5e7eb 100%)` }}
              />
              <p className="text-xs text-gray-500 mt-1">
                Clients entre ce seuil et le seuil élevé sont en risque moyen
              </p>
            </div>
          </div>
        </div>
      )}

      {/* KPIs Principaux */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-6 h-6 text-red-600" />
            <span className="text-sm text-gray-500 uppercase tracking-wide">Clients Risque Élevé</span>
          </div>
          <p className="text-4xl mb-1" style={{ color: '#201b54' }}>{clientsRisqueEleve.length}</p>
          <p className="text-xs text-gray-500">Sur {clients.length} clients analysés</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="w-6 h-6" style={{ color: '#cca026' }} />
            <span className="text-sm text-gray-500 uppercase tracking-wide">Montant à Risque</span>
          </div>
          <p className="text-4xl mb-1 text-red-700">{formatFCFA(montantRisque)}</p>
          <p className="text-xs text-gray-500">Encours crédit cumulé</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <Target className="w-6 h-6 text-orange-600" />
            <span className="text-sm text-gray-500 uppercase tracking-wide">Revenu Mensuel Menacé</span>
          </div>
          <p className="text-4xl mb-1 text-orange-700">{formatFCFA(revenuMensuelRisque)}</p>
          <p className="text-xs text-gray-500">Projections sur {horizon}j</p>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-orange-50 border-2 rounded-xl p-6" style={{ borderColor: '#ef4444' }}>
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-6 h-6 text-red-600" />
            <span className="text-sm text-gray-500 uppercase tracking-wide">Taux Churn Global</span>
          </div>
          <p className="text-4xl mb-1 text-red-700">{tauxChurnGlobal}%</p>
          <div className="flex items-center gap-2">
            <span className={`text-sm ${parseFloat(evolutionPct) > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {parseFloat(evolutionPct) > 0 ? '+' : ''}{evolutionPct}% vs M-1
            </span>
          </div>
        </div>
      </div>

      {/* Tendance avec cause principale */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ color: '#201b54' }}>Tendance Churn 2024-2025</h2>
          <div className="text-right">
            <p className="text-sm text-gray-500">Évolution mensuelle</p>
            <p className={`text-xl ${parseFloat(evolutionPct) > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {parseFloat(evolutionPct) > 0 ? '+' : ''}{evolutionPct}% vs M-1
            </p>
          </div>
        </div>
        <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-sm" style={{ color: '#201b54' }}>
            <strong>Cause Principale Identifiée :</strong> {causePrincipale}
          </p>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={evolutionChurn}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="mois" tick={{ fontSize: 11, fill: '#6b7280' }} />
            <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} label={{ value: 'Taux Churn (%)', angle: -90, position: 'insideLeft', style: { fontSize: 12, fill: '#6b7280' } }} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
              formatter={(value: any) => `${value}%`}
            />
            <Legend />
            <Line type="monotone" dataKey="annee2024" name="2024" stroke="#94a3b8" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="annee2025" name="2025" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Concentration du Risque (Barres Empilées) */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 style={{ color: '#201b54' }}>Concentration du Risque Churn</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setConcentrationFilter('tous')}
              className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                concentrationFilter === 'tous' 
                  ? 'bg-[#cca026] text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Vue Globale
            </button>
            <button
              onClick={() => setConcentrationFilter('sexe')}
              className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                concentrationFilter === 'sexe' 
                  ? 'bg-[#cca026] text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Par Sexe
            </button>
            <button
              onClick={() => setConcentrationFilter('type')}
              className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                concentrationFilter === 'type' 
                  ? 'bg-[#cca026] text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Par Type Client
            </button>
            <button
              onClick={() => setConcentrationFilter('agence')}
              className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                concentrationFilter === 'agence' 
                  ? 'bg-[#cca026] text-white' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Par Agence
            </button>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={getConcentrationData()} layout={concentrationFilter === 'tous' ? 'vertical' : 'horizontal'}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            {concentrationFilter === 'tous' ? (
              <>
                <XAxis type="number" tick={{ fontSize: 12, fill: '#6b7280' }} />
                <YAxis dataKey="categorie" type="category" tick={{ fontSize: 12, fill: '#6b7280' }} width={120} />
              </>
            ) : (
              <>
                <XAxis dataKey="categorie" tick={{ fontSize: 11, fill: '#6b7280' }} angle={-15} textAnchor="end" height={80} />
                <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              </>
            )}
            <Tooltip 
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
            />
            <Legend />
            {concentrationFilter === 'tous' ? (
              <Bar dataKey="Clients" fill="#cca026" />
            ) : (
              <>
                <Bar dataKey="Risque >80%" stackId="a" fill="#ef4444" />
                <Bar dataKey="Risque 50-80%" stackId="a" fill="#f97316" />
                <Bar dataKey="Risque <50%" stackId="a" fill="#22c55e" />
              </>
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Motifs de Départ (Impact sur Base Totale) */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="mb-4" style={{ color: '#201b54' }}>Motifs de Départ - Impact sur Base</h2>
          <div className="space-y-3">
            {motifsDepart.map((motif, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm" style={{ color: '#201b54' }}>{motif.motif}</span>
                  <span className="text-sm text-red-600">{motif.impactBasePct}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full bg-gradient-to-r from-red-600 to-red-400"
                    style={{ width: `${motif.impactBasePct * 5}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">Impacte {motif.clients} clients</p>
              </div>
            ))}
          </div>
        </div>

        {/* Évolution CA à Risque (PNB) */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="mb-4" style={{ color: '#201b54' }}>Évolution du CA à Risque (PNB)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={evolutionCArisque}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="mois" tick={{ fontSize: 11, fill: '#6b7280' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} label={{ value: 'M FCFA', angle: -90, position: 'insideLeft', style: { fontSize: 12 } }} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                formatter={(value: any) => `${value.toFixed(2)} M FCFA`}
              />
              <Legend />
              <Line type="monotone" dataKey="ca2024" name="CA 2024" stroke="#94a3b8" strokeWidth={2} />
              <Line type="monotone" dataKey="ca2025" name="CA 2025" stroke="#ef4444" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">
              Perte potentielle estimée : <strong>{formatFCFA(revenuMensuelRisque * 12)}</strong> sur 12 mois
            </p>
          </div>
        </div>
      </div>

      {/* Tableau des Clients à Risque avec Score Critique Pondéré */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 style={{ color: '#201b54' }}>Clients Critiques - Score Pondéré par Valeur</h2>
          {selectedClients.size > 0 && (
            <div className="flex items-center gap-3 px-4 py-2 bg-[#cca026] text-white rounded-lg">
              <span className="text-sm">{selectedClients.size} client{selectedClients.size > 1 ? 's' : ''} sélectionné{selectedClients.size > 1 ? 's' : ''}</span>
              <div className="flex gap-2">
                <button className="px-3 py-1 bg-white text-[#201b54] rounded text-sm hover:bg-gray-100 transition-colors">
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
                    {selectedClients.size === clientsRisqueDetails.length ? (
                      <CheckSquare className="w-4 h-4" style={{ color: '#cca026' }} />
                    ) : (
                      <Square className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </th>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Client</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Churn</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Montant à Risque</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Critique</th>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Facteurs Clés</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {clientsRisqueDetails.map((client, idx) => (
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
                    <span className="text-sm px-3 py-1 rounded bg-red-100 text-red-700">
                      {client.scoreChurn}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <p className="text-sm text-red-700">{formatFCFA(client.montantRisque)}</p>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <p className="text-lg text-red-600">{(client.criticalScore / 1000000).toFixed(1)}M</p>
                  </td>
                  <td className="py-3 px-4">
                    <div className="space-y-1">
                      {client.facteursPositifs.slice(0, 2).map((facteur, i) => (
                        <p key={i} className="text-xs text-green-700">+ {facteur}</p>
                      ))}
                      {client.facteursNegatifs.slice(0, 2).map((facteur, i) => (
                        <p key={i} className="text-xs text-red-700">- {facteur}</p>
                      ))}
                    </div>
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

      {/* Module de Simulation */}
      <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 rounded-xl p-6" style={{ borderColor: '#201b54' }}>
        <h2 className="mb-4" style={{ color: '#201b54' }}>Simulateur d'Actions de Rétention</h2>
        
        <div className="grid grid-cols-3 gap-4 mb-6">
          <button
            onClick={() => setSimulationType('campagne')}
            className={`p-4 rounded-lg border-2 transition-all ${
              simulationType === 'campagne'
                ? 'border-[#cca026] bg-white shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <Phone className="w-6 h-6 mb-2" style={{ color: simulationType === 'campagne' ? '#cca026' : '#6b7280' }} />
            <p className="text-sm" style={{ color: '#201b54' }}>Campagne Contact</p>
          </button>
          
          <button
            onClick={() => setSimulationType('tarifs')}
            className={`p-4 rounded-lg border-2 transition-all ${
              simulationType === 'tarifs'
                ? 'border-[#cca026] bg-white shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <DollarSign className="w-6 h-6 mb-2" style={{ color: simulationType === 'tarifs' ? '#cca026' : '#6b7280' }} />
            <p className="text-sm" style={{ color: '#201b54' }}>Réduction Frais</p>
          </button>
          
          <button
            onClick={() => setSimulationType('service')}
            className={`p-4 rounded-lg border-2 transition-all ${
              simulationType === 'service'
                ? 'border-[#cca026] bg-white shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <Target className="w-6 h-6 mb-2" style={{ color: simulationType === 'service' ? '#cca026' : '#6b7280' }} />
            <p className="text-sm" style={{ color: '#201b54' }}>Amélioration Service</p>
          </button>
        </div>

        <div className="bg-white rounded-lg p-4 mb-4">
          {simulationType === 'campagne' && (
            <div>
              <label className="block text-sm mb-2" style={{ color: '#201b54' }}>
                Fréquence de contact : <strong>{frequenceContact} fois/mois</strong>
              </label>
              <input
                type="range"
                min="1"
                max="4"
                value={frequenceContact}
                onChange={(e) => setFrequenceContact(Number(e.target.value))}
                className="w-full"
              />
            </div>
          )}
          
          {simulationType === 'tarifs' && (
            <div>
              <label className="block text-sm mb-2" style={{ color: '#201b54' }}>
                Réduction des frais : <strong>{reductionFrais}%</strong>
              </label>
              <input
                type="range"
                min="0"
                max="30"
                value={reductionFrais}
                onChange={(e) => setReductionFrais(Number(e.target.value))}
                className="w-full"
              />
            </div>
          )}
          
          {simulationType === 'service' && (
            <div>
              <label className="block text-sm mb-2" style={{ color: '#201b54' }}>
                Amélioration service : <strong>{ameliorationService}%</strong>
              </label>
              <input
                type="range"
                min="0"
                max="50"
                value={ameliorationService}
                onChange={(e) => setAmeliorationService(Number(e.target.value))}
                className="w-full"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-5 gap-4">
          <div className="bg-white rounded-lg p-4 text-center">
            <p className="text-xs text-gray-500 mb-1 uppercase">Nouveau Taux</p>
            <p className="text-2xl text-green-600">{simulation.nouveauTaux.toFixed(1)}%</p>
          </div>
          <div className="bg-white rounded-lg p-4 text-center">
            <p className="text-xs text-gray-500 mb-1 uppercase">Clients Sauvés</p>
            <p className="text-2xl" style={{ color: '#201b54' }}>{simulation.clientsSauves}</p>
          </div>
          <div className="bg-white rounded-lg p-4 text-center">
            <p className="text-xs text-gray-500 mb-1 uppercase">Coût Campagne</p>
            <p className="text-2xl text-orange-600">{formatFCFA(simulation.coutCampagne)}</p>
          </div>
          <div className="bg-white rounded-lg p-4 text-center">
            <p className="text-xs text-gray-500 mb-1 uppercase">Bénéfice Estimé</p>
            <p className="text-2xl text-green-600">{formatFCFA(simulation.beneficeEstime)}</p>
          </div>
          <div className="bg-white rounded-lg p-4 text-center">
            <p className="text-xs text-gray-500 mb-1 uppercase">ROI</p>
            <p className={`text-2xl ${parseFloat(simulation.roi) > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {simulation.roi}%
            </p>
            <div className="mt-2">
              <span className={`text-xs px-2 py-1 rounded ${
                simulation.fiabilite === 'Élevée' ? 'bg-green-100 text-green-700' :
                simulation.fiabilite === 'Moyenne' ? 'bg-yellow-100 text-yellow-700' :
                'bg-orange-100 text-orange-700'
              }`}>
                Fiabilité: {simulation.fiabilite}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}