import { Brain, TrendingDown, AlertTriangle, Sparkles, Calendar, Target, Zap } from 'lucide-react';
import { Client, formatFCFA } from '../data/clientsData';
import { useState } from 'react';

interface AnalyseChurnProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

export function AnalyseChurn({ clients, onSelectClient }: AnalyseChurnProps) {
  const [horizonTemporel, setHorizonTemporel] = useState<30 | 60 | 90>(30);

  // Clients à risque de churn (score > 60)
  const clientsRisque = clients.filter(c => c.scoreChurn > 60);
  
  // Prédictions IA par niveau de risque
  const critique = clientsRisque.filter(c => c.scoreChurn > 80).length;
  const eleve = clientsRisque.filter(c => c.scoreChurn > 60 && c.scoreChurn <= 80).length;
  const moyen = clients.filter(c => c.scoreChurn > 40 && c.scoreChurn <= 60).length;
  
  // TOP clients à forte valeur + risque élevé (tri automatique IA)
  const clientsPrioritaires = clients
    .filter(c => c.scoreChurn > 60)
    .sort((a, b) => {
      // Score de priorité IA : valeur × risque
      const scoreA = (a.encoursCreditFCFA / 1000000) * a.scoreChurn;
      const scoreB = (b.encoursCreditFCFA / 1000000) * b.scoreChurn;
      return scoreB - scoreA;
    })
    .slice(0, 20);

  // Calcul de l'impact potentiel
  const encoursRisque = clientsRisque.reduce((sum, c) => sum + c.encoursCreditFCFA, 0);
  const revenuRisque = clientsRisque.reduce((sum, c) => sum + c.revenuMensuelFCFA, 0);

  const getNiveauRisque = (score: number) => {
    if (score > 80) return { label: 'CRITIQUE', color: 'bg-red-600', textColor: 'text-white' };
    if (score > 60) return { label: 'ÉLEVÉ', color: 'bg-orange-500', textColor: 'text-white' };
    if (score > 40) return { label: 'MOYEN', color: 'bg-yellow-500', textColor: 'text-white' };
    return { label: 'FAIBLE', color: 'bg-green-500', textColor: 'text-white' };
  };

  const getPrioriteIA = (client: Client) => {
    const score = (client.encoursCreditFCFA / 1000000) * client.scoreChurn;
    if (score > 50000) return { label: 'P1 - Urgent', color: 'bg-red-100 text-red-700' };
    if (score > 10000) return { label: 'P2 - Élevé', color: 'bg-orange-100 text-orange-700' };
    if (score > 5000) return { label: 'P3 - Moyen', color: 'bg-yellow-100 text-yellow-700' };
    return { label: 'P4 - Faible', color: 'bg-blue-100 text-blue-700' };
  };

  const getFacteursChurn = (client: Client) => {
    const facteurs = [];
    
    if (client.fluxEntrantsEvolutionPct < -30) {
      facteurs.push({ 
        label: 'Baisse revenus significative', 
        impact: Math.abs(client.fluxEntrantsEvolutionPct),
        type: 'critique'
      });
    }
    
    if (client.derniereTransactionJours > 60) {
      facteurs.push({ 
        label: 'Inactivité prolongée', 
        impact: Math.min(100, client.derniereTransactionJours / 2),
        type: 'critique'
      });
    }
    
    if (client.nombreTransactionsMois < 3) {
      facteurs.push({ 
        label: 'Faible utilisation bancaire', 
        impact: 25,
        type: 'moyen'
      });
    }
    
    if (client.ancienneteAnnees < 2) {
      facteurs.push({ 
        label: 'Client récent (peu fidélisé)', 
        impact: 15,
        type: 'moyen'
      });
    }
    
    return facteurs.sort((a, b) => b.impact - a.impact).slice(0, 3);
  };

  const getRecommandationsIA = (client: Client) => {
    const recommandations = [];
    
    if (client.scoreChurn > 80 && client.encoursCreditFCFA > 10000000) {
      recommandations.push({
        action: 'Appel immédiat du Chargé d\'Affaires',
        justification: 'Client à forte valeur avec risque critique',
        impactEstime: -25,
        priorite: 1
      });
    }
    
    if (client.fluxEntrantsEvolutionPct < -30) {
      recommandations.push({
        action: 'Proposer restructuration de crédit',
        justification: 'Baisse de revenus détectée, risque d\'impayé',
        impactEstime: -18,
        priorite: 1
      });
    }
    
    if (client.scoreChurn > 70) {
      recommandations.push({
        action: 'Offre taux préférentiel (-1.5%)',
        justification: 'Incitation financière pour maintenir la relation',
        impactEstime: -15,
        priorite: 2
      });
    }
    
    if (client.derniereTransactionJours > 60) {
      recommandations.push({
        action: 'SMS de réactivation + bonus',
        justification: 'Relance proactive avec incentive',
        impactEstime: -12,
        priorite: 2
      });
    }
    
    return recommandations.slice(0, 3);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Brain className="w-8 h-8" style={{ color: '#cca026' }} />
          <h1 style={{ color: '#201b54' }}>Analyse Churn - Prédictions IA</h1>
        </div>
        <p className="text-gray-500">
          Modèle prédictif de risque de départ client basé sur l'analyse comportementale
        </p>
      </div>

      {/* Cartes Prédiction IA - EN HAUT */}
      <div className="grid grid-cols-4 gap-4">
        {/* Prédiction globale */}
        <div className="col-span-2 p-6 bg-gradient-to-br from-purple-50 to-blue-50 border-2 rounded-xl" style={{ borderColor: '#cca026' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#cca026' }}>
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-wide">Prédiction IA Globale</p>
              <p className="text-sm text-gray-500">Horizon {horizonTemporel} jours</p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <div className="text-3xl mb-1" style={{ color: '#201b54' }}>{critique}</div>
              <div className="text-xs px-2 py-1 rounded bg-red-600 text-white inline-block">CRITIQUE</div>
              <p className="text-xs text-gray-500 mt-1">Churn &gt; 80%</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-1" style={{ color: '#201b54' }}>{eleve}</div>
              <div className="text-xs px-2 py-1 rounded bg-orange-500 text-white inline-block">ÉLEVÉ</div>
              <p className="text-xs text-gray-500 mt-1">Churn 60-80%</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-1" style={{ color: '#201b54' }}>{moyen}</div>
              <div className="text-xs px-2 py-1 rounded bg-yellow-500 text-white inline-block">MOYEN</div>
              <p className="text-xs text-gray-500 mt-1">Churn 40-60%</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-xs text-gray-600">Horizon temporel :</span>
              <select
                value={horizonTemporel}
                onChange={(e) => setHorizonTemporel(Number(e.target.value) as 30 | 60 | 90)}
                className="text-xs px-2 py-1 border border-gray-300 rounded"
              >
                <option value={30}>30 jours</option>
                <option value={60}>60 jours</option>
                <option value={90}>90 jours</option>
              </select>
            </div>
          </div>
        </div>

        {/* Impact potentiel */}
        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Encours à Risque</p>
          </div>
          <p className="text-red-600 mb-1">{formatFCFA(encoursRisque, true)}</p>
          <p className="text-xs text-gray-500">
            {clientsRisque.length.toLocaleString('fr-FR')} clients concernés
          </p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown className="w-5 h-5 text-orange-600" />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Revenus à Risque</p>
          </div>
          <p className="text-orange-600 mb-1">{formatFCFA(revenuRisque, true)}</p>
          <p className="text-xs text-gray-500">CA mensuel menacé</p>
        </div>
      </div>

      {/* Tableau IA des clients prioritaires */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6" style={{ color: '#cca026' }} />
            <div>
              <h3 style={{ color: '#201b54' }}>Clients Prioritaires (Tri Automatique IA)</h3>
              <p className="text-sm text-gray-500">Classement par valeur × risque</p>
            </div>
          </div>
          <div className="text-xs text-gray-500">
            Modèle mis à jour : 29/12/2025
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">ID Client</th>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Nom</th>
                <th className="text-right py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Revenu/CA</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Churn</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Probabilité IA</th>
                <th className="text-right py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Crédit en Cours</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Priorité IA</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Action</th>
              </tr>
            </thead>
            <tbody>
              {clientsPrioritaires.map((client, idx) => {
                const niveau = getNiveauRisque(client.scoreChurn);
                const priorite = getPrioriteIA(client);
                
                return (
                  <tr
                    key={client.id}
                    onClick={() => onSelectClient(client)}
                    className={`border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                    }`}
                  >
                    <td className="py-3 px-4 text-sm text-gray-500">{client.id}</td>
                    <td className="py-3 px-4">
                      <p className="text-sm">
                        {client.type === 'Entreprise' ? client.nom : `${client.prenom} ${client.nom}`}
                      </p>
                      <p className="text-xs text-gray-500">{client.agence}</p>
                    </td>
                    <td className="py-3 px-4 text-sm text-right">{formatFCFA(client.revenuMensuelFCFA, true)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs px-2 py-1 rounded ${niveau.color} ${niveau.textColor}`}>
                        {client.scoreChurn}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`text-xs px-2 py-1 rounded ${niveau.color} ${niveau.textColor}`}>
                          {niveau.label}
                        </span>
                        <span className="text-xs text-gray-500">Sous {horizonTemporel}j</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm text-right">{formatFCFA(client.encoursCreditFCFA, true)}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs px-2 py-1 rounded ${priorite.color}`}>
                        {priorite.label}
                      </span>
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
                        Analyser
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explication IA - Exemple Client */}
      {clientsPrioritaires.length > 0 && (
        <div className="grid grid-cols-2 gap-6">
          {/* Facteurs d'influence */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Brain className="w-6 h-6" style={{ color: '#201b54' }} />
              <div>
                <h3 style={{ color: '#201b54' }}>Pourquoi l'IA prédit ce churn ?</h3>
                <p className="text-sm text-gray-500">Client exemple : {clientsPrioritaires[0].type === 'Entreprise' ? clientsPrioritaires[0].nom : `${clientsPrioritaires[0].prenom} ${clientsPrioritaires[0].nom}`}</p>
              </div>
            </div>

            <div className="space-y-3">
              {getFacteursChurn(clientsPrioritaires[0]).map((facteur, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">{facteur.label}</span>
                      <span className="text-sm text-red-600">{facteur.impact.toFixed(0)}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${facteur.impact}%`,
                          backgroundColor: facteur.type === 'critique' ? '#ef4444' : '#f97316'
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-500 mb-2">Confiance du modèle :</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: '87%', backgroundColor: '#22c55e' }}
                  />
                </div>
                <span className="text-sm" style={{ color: '#201b54' }}>87%</span>
              </div>
            </div>
          </div>

          {/* Recommandations IA */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="w-6 h-6" style={{ color: '#cca026' }} />
              <div>
                <h3 style={{ color: '#201b54' }}>Recommandations IA</h3>
                <p className="text-sm text-gray-500">Actions personnalisées avec impact estimé</p>
              </div>
            </div>

            <div className="space-y-3">
              {getRecommandationsIA(clientsPrioritaires[0]).map((reco, idx) => (
                <div key={idx} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs px-2 py-1 rounded ${
                          reco.priorite === 1 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                        }`}>
                          P{reco.priorite}
                        </span>
                        <p className="text-sm">{reco.action}</p>
                      </div>
                      <p className="text-xs text-gray-500">{reco.justification}</p>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-green-600 text-sm">{reco.impactEstime}%</div>
                      <p className="text-xs text-gray-500">Impact</p>
                    </div>
                  </div>
                  <button
                    className="w-full mt-2 px-4 py-2 rounded-lg text-white text-sm hover:opacity-90"
                    style={{ backgroundColor: '#cca026' }}
                  >
                    Appliquer l'action
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
