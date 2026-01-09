import { X, TrendingDown, TrendingUp, DollarSign, Calendar, AlertCircle, CheckCircle2, Loader2, History, Target, Activity, Sparkles, Eye } from 'lucide-react';
import { Client, formatFCFA, formatNumber, calculatePriorityScore, getPriorityBadge, generateFacteurs, generateTimeline, getClientTypologie } from '../data/clientsData';
import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import React from 'react';

interface ProfilClient360Props {
  client: Client;
  onClose: () => void;
  onActionApplied?: (clientId: string, action: string) => void;
}

interface RecommendedAction {
  id: string;
  titre: string;
  description: string;
  impactPrevu: string;
  impactPct: number;
  type: 'appel' | 'sms' | 'visite' | 'offre';
}

export function ProfilClient360({ client, onClose, onActionApplied }: ProfilClient360Props) {
  const [appliedActions, setAppliedActions] = useState<Set<string>>(new Set());
  const [applyingAction, setApplyingAction] = useState<string | null>(null);
  const [scoreAjuste, setScoreAjuste] = useState<number>(calculatePriorityScore(client));

  const priorityScore = scoreAjuste;
  const badge = getPriorityBadge(priorityScore, client);
  const facteurs = generateFacteurs(client);
  const timeline = generateTimeline(client);
  const typologie = getClientTypologie(client);

  // Calcul expliqué de la priorité
  const risqueNormalise = ((client.scoreChurn + client.scoreDormance) / 200 * 100).toFixed(0);
  const valeurClient = client.revenuMensuelFCFA * 12 + client.encoursCreditFCFA * 0.1;
  const valeurNormalisee = (Math.min(1, valeurClient / 100000000) * 100).toFixed(0);
  const pnbAnnuel = valeurClient * 0.035;

  // Actions recommandées selon le profil
  const getRecommendedActions = (): RecommendedAction[] => {
    const actions: RecommendedAction[] = [];

    if (client.segment === 'Salariés') {
      if (client.scoreChurn > 70) {
        actions.push({
          id: 'appel-conseiller',
          titre: 'Appel de courtoisie par le Conseiller',
          description: 'Prise de contact téléphonique pour écouter les besoins et proposer une offre personnalisée',
          impactPrevu: 'Réduction du risque de 20%',
          impactPct: -20,
          type: 'appel'
        });
      }
      if (client.scoreDormance > 70) {
        actions.push({
          id: 'sms-cashback',
          titre: 'SMS Cashback 10 000 FCFA',
          description: 'Envoi SMS avec code promo pour recevoir 10K FCFA sur 3 transactions',
          impactPrevu: 'Réduction dormance de 30%',
          impactPct: -30,
          type: 'sms'
        });
      }
      actions.push({
        id: 'offre-credit-scolaire',
        titre: 'Offre Crédit Scolaire Taux Préférentiel',
        description: 'Proposition de crédit scolaire à 6% (vs 8% standard) pour la rentrée',
        impactPrevu: 'Fidélisation +15%',
        impactPct: -15,
        type: 'offre'
      });
    } else if (client.segment === 'Indépendants') {
      if (client.scoreDormance > 70) {
        actions.push({
          id: 'terminal-mobile',
          titre: 'Terminal de Paiement Mobile Gratuit',
          description: 'Installation gratuite d\'un terminal mobile (3 mois offerts)',
          impactPrevu: 'Réactivation +40%',
          impactPct: -40,
          type: 'offre'
        });
      }
      if (client.scoreChurn > 70) {
        actions.push({
          id: 'visite-terrain',
          titre: 'Visite Terrain du Chargé de Clientèle',
          description: 'Déplacement sur le lieu d\'activité pour audit personnalisé',
          impactPrevu: 'Rétention +35%',
          impactPct: -35,
          type: 'visite'
        });
      }
      actions.push({
        id: 'micro-credit-express',
        titre: 'Micro-Crédit Express 24h',
        description: 'Proposition de crédit express (décaissement 24h) jusqu\'à 5M FCFA',
        impactPrevu: 'Satisfaction +25%',
        impactPct: -25,
        type: 'offre'
      });
    } else {
      // Entreprises
      actions.push({
        id: 'visite-charge-affaires',
        titre: 'Visite du Chargé d\'Affaires Entreprises',
        description: 'Rencontre avec le Directeur Général pour audit des besoins',
        impactPrevu: 'Rétention +45%',
        impactPct: -45,
        type: 'visite'
      });
      if (client.encoursCreditFCFA > 50000000) {
        actions.push({
          id: 'leasing-equipement',
          titre: 'Offre Leasing Équipement Taux Préférentiel',
          description: 'Proposition leasing à 7,5% (vs 9% standard) pour renouvellement équipement',
          impactPrevu: 'Upsell +50M FCFA',
          impactPct: -30,
          type: 'offre'
        });
      }
      actions.push({
        id: 'analyse-tresorerie',
        titre: 'Analyse Gratuite Flux de Trésorerie',
        description: 'Audit gratuit par un expert financier + recommandations optimisation',
        impactPrevu: 'Fidélisation +40%',
        impactPct: -40,
        type: 'offre'
      });
    }

    return actions;
  };

  const actions = getRecommendedActions();

  const handleApplyAction = (action: RecommendedAction) => {
    setApplyingAction(action.id);
    
    setTimeout(() => {
      setAppliedActions(new Set([...appliedActions, action.id]));
      const nouveauScore = Math.max(1, scoreAjuste + Math.floor(action.impactPct / 10));
      setScoreAjuste(nouveauScore);
      
      if (onActionApplied) {
        onActionApplied(client.id, action.titre);
      }
      
      setApplyingAction(null);
    }, 2000);
  };

  const getTypologieBadge = () => {
    switch (typologie) {
      case 'Corporate':
        return { label: 'Corporate', color: '#7c3aed', bgColor: '#f3e8ff' };
      case 'Institutionnel':
        return { label: 'Institutionnel', color: '#0284c7', bgColor: '#e0f2fe' };
      default:
        return { label: 'PME', color: '#f59e0b', bgColor: '#fef3c7' };
    }
  };

  const typoBadge = getTypologieBadge();

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-[#201b54] to-[#2d2768]">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-3">
                <h2 className="text-2xl text-white">
                  {client.type === 'Entreprise' ? client.nom : `${client.prenom} ${client.nom}`}
                </h2>
                
                {/* Badge Typologie */}
                <div 
                  className="px-3 py-1 rounded-lg text-sm font-semibold"
                  style={{ backgroundColor: typoBadge.bgColor, color: typoBadge.color }}
                >
                  {typoBadge.label}
                </div>

                {/* Badge Priorité EN POURCENTAGE */}
                <div 
                  className="px-4 py-2 rounded-lg text-sm font-semibold shadow-md"
                  style={{ backgroundColor: badge.bgColor, color: badge.color }}
                >
                  {priorityScore}% de priorité - {badge.label}
                </div>
              </div>
              <p className="text-white/80 text-sm">
                {client.type === 'Entreprise' 
                  ? `${client.secteurActivite}` 
                  : `${client.segment.slice(0, -1)} - ${client.employeur || client.secteurActivite}`}
              </p>
              <p className="text-white/60 text-xs mt-1">
                {client.agence} • {client.ville} • Client ID: {client.id}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-220px)]">
          
          {/* Section 1: Résumé Global */}
          <div className="mb-6">
            <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: '#201b54' }}>
              <Eye className="w-5 h-5" />
              Résumé Global
            </h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
                <p className="text-xs text-blue-600 uppercase tracking-wide mb-2">Ancienneté</p>
                <p className="text-3xl" style={{ color: '#201b54' }}>{client.ancienneteAnnees} ans</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                <p className="text-xs text-green-600 uppercase tracking-wide mb-2">Transactions/mois</p>
                <p className="text-3xl" style={{ color: '#201b54' }}>{client.nombreTransactionsMois}</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-4 border border-purple-200">
                <p className="text-xs text-purple-600 uppercase tracking-wide mb-2">Dernière activité</p>
                <p className="text-3xl" style={{ color: '#201b54' }}>{client.derniereTransactionJours}j</p>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-4 border border-orange-200">
                <p className="text-xs text-orange-600 uppercase tracking-wide mb-2">Évolution flux</p>
                <p className={`text-3xl ${client.fluxEntrantsEvolutionPct >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {client.fluxEntrantsEvolutionPct >= 0 ? '+' : ''}{client.fluxEntrantsEvolutionPct}%
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Indicateurs Financiers Clés */}
          <div className="mb-6">
            <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: '#201b54' }}>
              <DollarSign className="w-5 h-5" />
              Indicateurs Financiers Clés
            </h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white border-2 rounded-xl p-4" style={{ borderColor: '#201b54' }}>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Encours Crédit</p>
                <p className="text-2xl" style={{ color: '#201b54' }}>
                  {formatFCFA(client.encoursCreditFCFA)}
                </p>
              </div>
              <div className="bg-white border-2 rounded-xl p-4 border-green-200">
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">
                  {client.type === 'Entreprise' ? 'CA Mensuel' : 'Revenu Mensuel'}
                </p>
                <p className="text-2xl" style={{ color: '#201b54' }}>
                  {formatFCFA(client.revenuMensuelFCFA)}
                </p>
              </div>
              <div className="bg-white border-2 rounded-xl p-4 border-purple-200">
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Valeur Client (Annuelle)</p>
                <p className="text-2xl" style={{ color: '#201b54' }}>
                  {formatFCFA(valeurClient)}
                </p>
              </div>
              <div className="bg-white border-2 rounded-xl p-4" style={{ borderColor: '#cca026' }}>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">PNB Généré/An</p>
                <p className="text-2xl" style={{ color: '#cca026' }}>
                  {formatFCFA(pnbAnnuel)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            {/* Section 3: Risque de Churn */}
            <div>
              <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: '#201b54' }}>
                <TrendingDown className="w-5 h-5" />
                Risque de Churn
              </h3>
              <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-red-900">Score Churn</span>
                  <span className="text-3xl text-red-700">{client.scoreChurn}%</span>
                </div>
                <div className="w-full bg-red-200 rounded-full h-3">
                  <div 
                    className="h-3 rounded-full bg-red-600 transition-all"
                    style={{ width: `${client.scoreChurn}%` }}
                  />
                </div>
                <p className="text-xs text-red-700 mt-3">
                  {client.scoreChurn > 80 ? 'Risque critique de départ imminent' :
                   client.scoreChurn > 60 ? 'Risque élevé - surveillance nécessaire' :
                   client.scoreChurn > 40 ? 'Risque modéré' :
                   'Risque faible - client stable'}
                </p>
              </div>
            </div>

            {/* Section 4: Niveau de Dormance */}
            <div>
              <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: '#201b54' }}>
                <Activity className="w-5 h-5" />
                Niveau de Dormance
              </h3>
              <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-orange-900">Score Dormance</span>
                  <span className="text-3xl text-orange-700">{client.scoreDormance}%</span>
                </div>
                <div className="w-full bg-orange-200 rounded-full h-3">
                  <div 
                    className="h-3 rounded-full bg-orange-600 transition-all"
                    style={{ width: `${client.scoreDormance}%` }}
                  />
                </div>
                <p className="text-xs text-orange-700 mt-3">
                  {client.scoreDormance > 80 ? 'Inactivité sévère - réactivation urgente' :
                   client.scoreDormance > 60 ? 'Inactivité importante' :
                   client.scoreDormance > 40 ? 'Activité modérée' :
                   'Client actif'}
                </p>
              </div>
            </div>
          </div>

          {/* Explication du Score de Priorité */}
          <div className="mb-6 bg-gradient-to-br from-yellow-50 to-orange-50 border-2 rounded-xl p-6" style={{ borderColor: '#cca026' }}>
            <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: '#201b54' }}>
              <Target className="w-5 h-5" />
              Calcul du Score de Priorité : {priorityScore}%
            </h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm mb-3" style={{ color: '#201b54' }}>
                  <strong>Formule :</strong> (60% Risque) + (40% Valeur Financière)
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Risque normalisé (Churn + Dormance)</span>
                    <span className="text-sm font-semibold" style={{ color: '#201b54' }}>{risqueNormalise}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Valeur client normalisée</span>
                    <span className="text-sm font-semibold" style={{ color: '#201b54' }}>{valeurNormalisee}%</span>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border-l-4" style={{ borderColor: '#cca026' }}>
                <p className="text-sm mb-2" style={{ color: '#201b54' }}>
                  <strong>Interprétation IA :</strong>
                </p>
                <p className="text-sm text-gray-700">
                  {priorityScore > 80 
                    ? "Client à très haute priorité : combine un risque élevé et une forte valeur financière. Action immédiate requise."
                    : priorityScore > 60
                    ? "Client prioritaire : risque significatif avec valeur importante. Planifier action sous 48h."
                    : priorityScore > 40
                    ? "Client à surveiller : risque modéré ou valeur moyenne. Suivi régulier recommandé."
                    : "Client stable : risque faible ou faible valeur. Gestion standard."}
                </p>
              </div>
            </div>
          </div>

          {/* Section 5: Historique Comportemental */}
          <div className="mb-6">
            <h3 className="text-lg mb-4 flex items-center gap-2" style={{ color: '#201b54' }}>
              <History className="w-5 h-5" />
              Historique Comportemental (12 mois)
            </h3>
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="mois" tick={{ fontSize: 11, fill: '#6b7280' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="scoreChurn" name="Churn" stroke="#ef4444" strokeWidth={2} />
                  <Line type="monotone" dataKey="scoreDormance" name="Dormance" stroke="#f97316" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Facteurs Détaillés */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {/* Points Forts */}
            <div className="bg-green-50 border-l-4 border-green-600 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <h4 className="text-sm text-green-900">Points Forts</h4>
              </div>
              <div className="space-y-2">
                {facteurs.facteursPositifs.map((facteur, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-green-600 text-xs mt-0.5">▪</span>
                    <p className="text-sm text-green-800">{facteur}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Points Faibles */}
            <div className="bg-orange-50 border-l-4 border-orange-600 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                <h4 className="text-sm text-orange-900">Points Faibles</h4>
              </div>
              <div className="space-y-2">
                {facteurs.facteursNegatifs.map((facteur, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-orange-600 text-xs mt-0.5">▪</span>
                    <p className="text-sm text-orange-800">{facteur}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Risques Financiers */}
            <div className="bg-red-50 border-l-4 border-red-600 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <DollarSign className="w-5 h-5 text-red-600" />
                <h4 className="text-sm text-red-900">Risques Financiers</h4>
              </div>
              <div className="space-y-2">
                {facteurs.risquesFinanciers.length > 0 ? (
                  facteurs.risquesFinanciers.map((facteur, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="text-red-600 text-xs mt-0.5">▪</span>
                      <p className="text-sm text-red-800">{facteur}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-600">Exposition financière maîtrisée</p>
                )}
              </div>
            </div>
          </div>

          {/* Section 6: Recommandations IA */}
          <div className="pt-6 border-t-2 border-gray-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg" style={{ backgroundColor: '#cca026' }}>
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg" style={{ color: '#201b54' }}>
                  Recommandations IA Personnalisées
                </h3>
                <p className="text-sm text-gray-600">
                  Actions optimisées selon le profil et le niveau de priorité
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {actions.map((action) => {
                const isApplied = appliedActions.has(action.id);
                const isApplying = applyingAction === action.id;

                return (
                  <div
                    key={action.id}
                    className={`border-2 rounded-xl p-4 transition-all ${
                      isApplied 
                        ? 'bg-green-50 border-green-200 opacity-75' 
                        : 'bg-white border-gray-200 hover:border-[#cca026] hover:shadow-md'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-sm" style={{ color: '#201b54' }}>
                            {action.titre}
                          </h4>
                          {isApplied && (
                            <span className="px-2 py-0.5 bg-green-600 text-white text-xs rounded">
                              ✓ Appliqué
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{action.description}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                            {action.impactPrevu}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleApplyAction(action)}
                        disabled={isApplied || isApplying}
                        className="ml-4 px-6 py-3 rounded-lg text-white text-sm font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        style={{ 
                          backgroundColor: isApplied ? '#10b981' : '#cca026',
                        }}
                      >
                        {isApplying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Application...</span>
                          </>
                        ) : isApplied ? (
                          <>
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Validé</span>
                          </>
                        ) : (
                          <span>APPLIQUER</span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {appliedActions.size > 0 && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>{appliedActions.size}</strong> action{appliedActions.size > 1 ? 's' : ''} appliquée{appliedActions.size > 1 ? 's' : ''}.
                  Nouveau score de priorité: <strong>{scoreAjuste}%</strong> (amélioration constatée)
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <p className="text-xs text-gray-500">
            Profil Client 360° • Dernière mise à jour: {new Date().toLocaleString('fr-FR')}
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-sm transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}