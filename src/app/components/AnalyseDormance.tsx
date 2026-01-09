import { Brain, Moon, AlertTriangle, Sparkles, Clock, Target, Zap, TrendingUp } from 'lucide-react';
import { Client, formatFCFA } from '../data/clientsData';
import { useState } from 'react';

interface AnalyseDormanceProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
}

export function AnalyseDormance({ clients, onSelectClient }: AnalyseDormanceProps) {
  const [delaiPrediction, setDelaiPrediction] = useState<30 | 60 | 90>(30);

  // Segmentation IA
  const clientsActifsARisque = clients.filter(c => 
    c.scoreDormance > 60 && c.derniereTransactionJours < 30
  );
  
  const clientsDejaDormants = clients.filter(c => 
    c.scoreDormance > 70 && c.derniereTransactionJours > 60
  );
  
  const clientsCritiquesForteValeur = clients.filter(c =>
    c.scoreDormance > 70 && c.encoursCreditFCFA > 10000000
  );

  // Prédictions par niveau
  const critique = clients.filter(c => c.scoreDormance > 80).length;
  const eleve = clients.filter(c => c.scoreDormance > 60 && c.scoreDormance <= 80).length;
  const moyen = clients.filter(c => c.scoreDormance > 40 && c.scoreDormance <= 60).length;

  // TOP clients prioritaires (forte valeur + risque dormance élevé)
  const clientsPrioritaires = clients
    .filter(c => c.scoreDormance > 60)
    .sort((a, b) => {
      const scoreA = (a.encoursCreditFCFA / 1000000) * a.scoreDormance;
      const scoreB = (b.encoursCreditFCFA / 1000000) * b.scoreDormance;
      return scoreB - scoreA;
    })
    .slice(0, 20);

  const getNiveauRisque = (score: number) => {
    if (score > 80) return { label: 'CRITIQUE', color: 'bg-red-600', textColor: 'text-white' };
    if (score > 60) return { label: 'ÉLEVÉ', color: 'bg-orange-500', textColor: 'text-white' };
    if (score > 40) return { label: 'MOYEN', color: 'bg-yellow-500', textColor: 'text-white' };
    return { label: 'FAIBLE', color: 'bg-green-500', textColor: 'text-white' };
  };

  const getDelaiEstime = (client: Client) => {
    // Prédiction du délai avant dormance complète
    const joursSansActivite = client.derniereTransactionJours;
    const tendance = client.fluxEntrantsEvolutionPct;
    
    if (joursSansActivite > 90) return { jours: 0, label: 'Déjà dormant' };
    if (tendance < -40 && joursSansActivite > 30) return { jours: 15, label: '~15 jours' };
    if (client.scoreDormance > 70) return { jours: 30, label: '~30 jours' };
    if (client.scoreDormance > 50) return { jours: 60, label: '~60 jours' };
    return { jours: 90, label: '~90 jours' };
  };

  const getComportementsObserves = (client: Client) => {
    const comportements = [];
    
    if (client.nombreTransactionsMois === 0) {
      comportements.push({
        label: 'Aucune transaction ce mois',
        impact: 35,
        type: 'critique'
      });
    } else if (client.nombreTransactionsMois < 3) {
      comportements.push({
        label: `Seulement ${client.nombreTransactionsMois} transactions ce mois`,
        impact: 25,
        type: 'moyen'
      });
    }
    
    if (client.derniereTransactionJours > 60) {
      comportements.push({
        label: `${client.derniereTransactionJours} jours sans activité`,
        impact: Math.min(40, client.derniereTransactionJours / 3),
        type: 'critique'
      });
    }
    
    if (client.fluxEntrantsEvolutionPct < -20) {
      comportements.push({
        label: `Baisse d'activité de ${Math.abs(client.fluxEntrantsEvolutionPct)}%`,
        impact: Math.abs(client.fluxEntrantsEvolutionPct),
        type: 'moyen'
      });
    }
    
    const moyenneTransactionsAttendues = client.segment === 'Entreprises' ? 15 : 
                                         client.segment === 'Salariés' ? 8 : 12;
    if (client.nombreTransactionsMois < moyenneTransactionsAttendues / 2) {
      comportements.push({
        label: 'Utilisation très inférieure à la norme',
        impact: 20,
        type: 'moyen'
      });
    }
    
    return comportements.sort((a, b) => b.impact - a.impact).slice(0, 3);
  };

  const getRecommandationsPreventives = (client: Client) => {
    const recommandations = [];
    
    if (client.scoreDormance > 80 && client.encoursCreditFCFA > 10000000) {
      recommandations.push({
        action: 'Visite terrain URGENTE du conseiller',
        justification: 'Client à forte valeur en voie de dormance imminente',
        impactEstime: -30,
        priorite: 1,
        typeMessage: 'Appel personnalisé + visite'
      });
    }
    
    if (client.derniereTransactionJours > 60 && client.segment === 'Salariés') {
      recommandations.push({
        action: 'Proposition crédit express (24h)',
        justification: 'Réactivation par avantage financier immédiat',
        impactEstime: -20,
        priorite: 1,
        typeMessage: 'SMS + Email personnalisé'
      });
    }
    
    if (client.scoreDormance > 70 && client.segment === 'Indépendants') {
      recommandations.push({
        action: 'Offre terminal mobile gratuit 3 mois',
        justification: 'Faciliter les transactions quotidiennes',
        impactEstime: -25,
        priorite: 2,
        typeMessage: 'Appel commercial'
      });
    }
    
    if (client.scoreDormance > 60) {
      const bonus = client.segment === 'Entreprises' ? '50 000 FCFA' : '10 000 FCFA';
      recommandations.push({
        action: `Bonus de réactivation ${bonus}`,
        justification: 'Incentive financière pour relancer l\'activité',
        impactEstime: -15,
        priorite: 2,
        typeMessage: 'SMS automatisé'
      });
    }
    
    if (client.nombreTransactionsMois < 3) {
      recommandations.push({
        action: 'Formation gratuite banque digitale',
        justification: 'Réduire les frictions d\'utilisation',
        impactEstime: -12,
        priorite: 3,
        typeMessage: 'Email + invitation'
      });
    }
    
    return recommandations.slice(0, 4);
  };

  const getPrioriteIA = (client: Client) => {
    const score = (client.encoursCreditFCFA / 1000000) * client.scoreDormance;
    if (score > 50000) return { label: 'P1 - Urgent', color: 'bg-red-100 text-red-700' };
    if (score > 10000) return { label: 'P2 - Élevé', color: 'bg-orange-100 text-orange-700' };
    if (score > 5000) return { label: 'P3 - Moyen', color: 'bg-yellow-100 text-yellow-700' };
    return { label: 'P4 - Faible', color: 'bg-blue-100 text-blue-700' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Moon className="w-8 h-8" style={{ color: '#cca026' }} />
          <h1 style={{ color: '#201b54' }}>Analyse Dormance - Prédiction Temporelle</h1>
        </div>
        <p className="text-gray-500">
          Anticipation de l'inactivité client avant qu'elle ne se produise
        </p>
      </div>

      {/* Cartes Prédiction IA - EN HAUT */}
      <div className="grid grid-cols-4 gap-4">
        {/* Risque de Dormance */}
        <div className="col-span-2 p-6 bg-gradient-to-br from-orange-50 to-yellow-50 border-2 rounded-xl" style={{ borderColor: '#cca026' }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-lg" style={{ backgroundColor: '#cca026' }}>
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xs text-gray-600 uppercase tracking-wide">Risque de Dormance Future</p>
              <p className="text-sm text-gray-500">Prédiction à {delaiPrediction} jours</p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <div className="text-3xl mb-1" style={{ color: '#201b54' }}>{critique}</div>
              <div className="text-xs px-2 py-1 rounded bg-red-600 text-white inline-block">CRITIQUE</div>
              <p className="text-xs text-gray-500 mt-1">Dorm. &gt; 80%</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-1" style={{ color: '#201b54' }}>{eleve}</div>
              <div className="text-xs px-2 py-1 rounded bg-orange-500 text-white inline-block">ÉLEVÉ</div>
              <p className="text-xs text-gray-500 mt-1">Dorm. 60-80%</p>
            </div>
            <div className="text-center">
              <div className="text-3xl mb-1" style={{ color: '#201b54' }}>{moyen}</div>
              <div className="text-xs px-2 py-1 rounded bg-yellow-500 text-white inline-block">MOYEN</div>
              <p className="text-xs text-gray-500 mt-1">Dorm. 40-60%</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-xs text-gray-600">Délai de prédiction :</span>
              <select
                value={delaiPrediction}
                onChange={(e) => setDelaiPrediction(Number(e.target.value) as 30 | 60 | 90)}
                className="text-xs px-2 py-1 border border-gray-300 rounded"
              >
                <option value={30}>30 jours</option>
                <option value={60}>60 jours</option>
                <option value={90}>90 jours</option>
              </select>
            </div>
          </div>
        </div>

        {/* Segmentation IA */}
        <div className="col-span-2 grid grid-rows-3 gap-3">
          <div className="p-4 bg-white border border-gray-200 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Actifs mais à Risque</p>
                <p style={{ color: '#201b54' }}>{clientsActifsARisque.length}</p>
              </div>
              <TrendingUp className="w-6 h-6 text-orange-500" />
            </div>
            <p className="text-xs text-gray-500 mt-2">Prévention possible</p>
          </div>

          <div className="p-4 bg-white border border-gray-200 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Déjà Dormants</p>
                <p className="text-red-600">{clientsDejaDormants.length}</p>
              </div>
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <p className="text-xs text-gray-500 mt-2">Action urgente requise</p>
          </div>

          <div className="p-4 bg-white border border-gray-200 rounded-xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Critiques Forte Valeur</p>
                <p style={{ color: '#cca026' }}>{clientsCritiquesForteValeur.length}</p>
              </div>
              <Target className="w-6 h-6" style={{ color: '#cca026' }} />
            </div>
            <p className="text-xs text-gray-500 mt-2">Priorité maximale</p>
          </div>
        </div>
      </div>

      {/* Tableau IA des clients */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6" style={{ color: '#cca026' }} />
            <div>
              <h3 style={{ color: '#201b54' }}>Clients à Risque de Dormance (Tri IA)</h3>
              <p className="text-sm text-gray-500">Classement par valeur × probabilité de dormance</p>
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
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Jours Inactifs</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Score Dormance</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Délai Estimé</th>
                <th className="text-right py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Encours</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Priorité IA</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Action</th>
              </tr>
            </thead>
            <tbody>
              {clientsPrioritaires.map((client, idx) => {
                const niveau = getNiveauRisque(client.scoreDormance);
                const priorite = getPrioriteIA(client);
                const delai = getDelaiEstime(client);
                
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
                    <td className="py-3 px-4 text-center">
                      <span className="text-sm">{client.derniereTransactionJours}</span>
                      <p className="text-xs text-gray-500">jours</p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs px-2 py-1 rounded ${niveau.color} ${niveau.textColor}`}>
                        {client.scoreDormance}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`text-xs px-2 py-1 rounded ${
                        delai.jours === 0 ? 'bg-red-600 text-white' :
                        delai.jours <= 30 ? 'bg-orange-500 text-white' :
                        'bg-yellow-500 text-white'
                      }`}>
                        {delai.label}
                      </span>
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
          {/* Comportements observés */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Brain className="w-6 h-6" style={{ color: '#201b54' }} />
              <div>
                <h3 style={{ color: '#201b54' }}>Comportements Observés</h3>
                <p className="text-sm text-gray-500">
                  Client : {clientsPrioritaires[0].type === 'Entreprise' ? clientsPrioritaires[0].nom : `${clientsPrioritaires[0].prenom} ${clientsPrioritaires[0].nom}`}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {getComportementsObserves(clientsPrioritaires[0]).map((comp, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm">{comp.label}</span>
                      <span className="text-sm text-orange-600">{comp.impact.toFixed(0)}%</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${comp.impact}%`,
                          backgroundColor: comp.type === 'critique' ? '#ef4444' : '#f97316'
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-gray-500">Historique influent :</p>
                <span className="text-sm" style={{ color: '#201b54' }}>
                  Ancienneté {clientsPrioritaires[0].ancienneteAnnees} ans
                </span>
              </div>
              <p className="text-xs text-gray-600">
                Modèle basé sur {clientsPrioritaires[0].ancienneteAnnees * 12} mois de données comportementales
              </p>
            </div>
          </div>

          {/* Recommandations Préventives */}
          <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="w-6 h-6" style={{ color: '#cca026' }} />
              <div>
                <h3 style={{ color: '#201b54' }}>Recommandations Préventives</h3>
                <p className="text-sm text-gray-500">Actions avant dormance complète</p>
              </div>
            </div>

            <div className="space-y-3">
              {getRecommandationsPreventives(clientsPrioritaires[0]).map((reco, idx) => (
                <div key={idx} className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs px-2 py-1 rounded ${
                          reco.priorite === 1 ? 'bg-red-100 text-red-700' : 
                          reco.priorite === 2 ? 'bg-orange-100 text-orange-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          P{reco.priorite}
                        </span>
                        <p className="text-sm">{reco.action}</p>
                      </div>
                      <p className="text-xs text-gray-500 mb-1">{reco.justification}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-gray-400">Type:</span>
                        <span className="text-xs px-2 py-0.5 bg-blue-50 text-blue-700 rounded">
                          {reco.typeMessage}
                        </span>
                      </div>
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
                    Programmer l'action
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
