import { Settings, Brain, Shield, Database, TrendingUp, AlertTriangle, Clock, Sliders } from 'lucide-react';
import { useState } from 'react';

export function ParametresIA() {
  const [seuilChurnCritique, setSeuilChurnCritique] = useState(80);
  const [seuilChurnEleve, setSeuilChurnEleve] = useState(60);
  const [seuilDormanceCritique, setSeuilDormanceCritique] = useState(80);
  const [fenetreTemporelle, setFenetreTemporelle] = useState(90);
  const [apprentissageActif, setApprentissageActif] = useState(true);

  // Historique des prédictions (simulé)
  const historiquePredictions = [
    { date: '28/12/2025 14:30', version: 'v2.4.1', clients: 30000, duree: '2m 34s', precision: 91.2 },
    { date: '27/12/2025 09:15', version: 'v2.4.1', clients: 29987, duree: '2m 31s', precision: 90.8 },
    { date: '26/12/2025 16:45', version: 'v2.4.0', clients: 29965, duree: '2m 45s', precision: 89.5 },
    { date: '25/12/2025 10:20', version: 'v2.4.0', clients: 29943, duree: '2m 38s', precision: 90.1 },
    { date: '24/12/2025 15:00', version: 'v2.3.2', clients: 29920, duree: '3m 12s', precision: 88.7 }
  ];

  // Variables du modèle
  const variablesModele = [
    { nom: 'Flux entrants (évolution)', poids: 35, importance: 'Très élevée' },
    { nom: 'Jours sans transaction', poids: 28, importance: 'Élevée' },
    { nom: 'Nombre transactions/mois', poids: 18, importance: 'Élevée' },
    { nom: 'Ancienneté client', poids: 12, importance: 'Moyenne' },
    { nom: 'Encours crédit', poids: 7, importance: 'Faible' }
  ];

  // Données pour apprentissage
  const donneesApprentissage = [
    { type: 'Actions effectuées', total: 505, utilisees: 478, statut: 'Intégrées' },
    { type: 'Résultats observés', total: 342, utilisees: 342, statut: 'Validées' },
    { type: 'Nouveaux clients', total: 1234, utilisees: 1234, statut: 'Analysés' },
    { type: 'Modifications scores', total: 8956, utilisees: 8723, statut: 'Traitées' }
  ];

  const modelVersion = 'v2.4.1';
  const dernierEntrainement = '15/12/2025';
  const prochainEntrainement = '15/01/2026';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Settings className="w-8 h-8" style={{ color: '#cca026' }} />
          <h1 style={{ color: '#201b54' }}>Paramètres IA - Gouvernance des Modèles</h1>
        </div>
        <p className="text-gray-500">
          Contrôle, explication et amélioration continue des modèles prédictifs
        </p>
      </div>

      {/* Info Modèle Actuel */}
      <div className="grid grid-cols-4 gap-4">
        <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-2 rounded-xl" style={{ borderColor: '#201b54' }}>
          <div className="flex items-center gap-2 mb-3">
            <Brain className="w-6 h-6" style={{ color: '#201b54' }} />
            <p className="text-xs text-gray-600 uppercase tracking-wide">Version Modèle</p>
          </div>
          <p style={{ color: '#201b54' }} className="mb-1">{modelVersion}</p>
          <p className="text-xs text-gray-500">Modèle actif</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-5 h-5 text-gray-500" />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Dernier Entraînement</p>
          </div>
          <p style={{ color: '#201b54' }} className="mb-1">{dernierEntrainement}</p>
          <p className="text-xs text-gray-500">Il y a 14 jours</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 text-green-600" />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Précision Moyenne</p>
          </div>
          <p className="text-green-600 mb-1">91.2%</p>
          <p className="text-xs text-gray-500">Sur 30j glissants</p>
        </div>

        <div className="p-6 bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center gap-2 mb-3">
            <Database className="w-5 h-5" style={{ color: '#cca026' }} />
            <p className="text-xs text-gray-500 uppercase tracking-wide">Prochain Entraînement</p>
          </div>
          <p style={{ color: '#cca026' }} className="mb-1">{prochainEntrainement}</p>
          <p className="text-xs text-gray-500">Dans 17 jours</p>
        </div>
      </div>

      {/* Paramètres des Modèles */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Sliders className="w-6 h-6" style={{ color: '#201b54' }} />
          <div>
            <h3 style={{ color: '#201b54' }}>Paramètres des Modèles</h3>
            <p className="text-sm text-gray-500">Configuration des seuils et fenêtres de prédiction</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {/* Seuils Churn */}
          <div className="p-6 bg-red-50 border border-red-100 rounded-xl">
            <h4 className="mb-4 text-red-900">Seuils Churn</h4>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-gray-700">Critique (Alerte Rouge)</label>
                  <span className="text-sm" style={{ color: '#201b54' }}>&gt; {seuilChurnCritique}%</span>
                </div>
                <input
                  type="range"
                  min="70"
                  max="95"
                  value={seuilChurnCritique}
                  onChange={(e) => setSeuilChurnCritique(Number(e.target.value))}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${(seuilChurnCritique-70)/0.25}%, #e5e7eb ${(seuilChurnCritique-70)/0.25}%, #e5e7eb 100%)`
                  }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-gray-700">Élevé (Alerte Orange)</label>
                  <span className="text-sm" style={{ color: '#201b54' }}>&gt; {seuilChurnEleve}%</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="80"
                  value={seuilChurnEleve}
                  onChange={(e) => setSeuilChurnEleve(Number(e.target.value))}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #f97316 0%, #f97316 ${(seuilChurnEleve-40)/0.4}%, #e5e7eb ${(seuilChurnEleve-40)/0.4}%, #e5e7eb 100%)`
                  }}
                />
              </div>
            </div>
          </div>

          {/* Seuils Dormance */}
          <div className="p-6 bg-orange-50 border border-orange-100 rounded-xl">
            <h4 className="mb-4 text-orange-900">Seuils Dormance</h4>
            
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-gray-700">Critique</label>
                  <span className="text-sm" style={{ color: '#201b54' }}>&gt; {seuilDormanceCritique}%</span>
                </div>
                <input
                  type="range"
                  min="70"
                  max="95"
                  value={seuilDormanceCritique}
                  onChange={(e) => setSeuilDormanceCritique(Number(e.target.value))}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #f97316 0%, #f97316 ${(seuilDormanceCritique-70)/0.25}%, #e5e7eb ${(seuilDormanceCritique-70)/0.25}%, #e5e7eb 100%)`
                  }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm text-gray-700">Fenêtre Temporelle Prédiction</label>
                  <span className="text-sm" style={{ color: '#201b54' }}>{fenetreTemporelle} jours</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="180"
                  step="30"
                  value={fenetreTemporelle}
                  onChange={(e) => setFenetreTemporelle(Number(e.target.value))}
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #cca026 0%, #cca026 ${(fenetreTemporelle-30)/1.5}%, #e5e7eb ${(fenetreTemporelle-30)/1.5}%, #e5e7eb 100%)`
                  }}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>30j</span>
                  <span>60j</span>
                  <span>90j</span>
                  <span>120j</span>
                  <span>150j</span>
                  <span>180j</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            className="px-6 py-2 rounded-lg text-white hover:opacity-90 transition-opacity"
            style={{ backgroundColor: '#cca026' }}
          >
            Enregistrer les modifications
          </button>
        </div>
      </div>

      {/* Pondérations des Variables */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Brain className="w-6 h-6" style={{ color: '#201b54' }} />
          <div>
            <h3 style={{ color: '#201b54' }}>Pondérations des Variables</h3>
            <p className="text-sm text-gray-500">Impact de chaque variable dans le calcul des scores</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Variable</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Poids (%)</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Importance</th>
                <th className="text-right py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Visualisation</th>
              </tr>
            </thead>
            <tbody>
              {variablesModele.map((variable, idx) => (
                <tr
                  key={variable.nom}
                  className={`border-b border-gray-100 ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                  }`}
                >
                  <td className="py-3 px-4 text-sm">{variable.nom}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-sm" style={{ color: '#201b54' }}>{variable.poids}%</span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-xs px-3 py-1 rounded ${
                      variable.importance === 'Très élevée' ? 'bg-red-100 text-red-700' :
                      variable.importance === 'Élevée' ? 'bg-orange-100 text-orange-700' :
                      variable.importance === 'Moyenne' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {variable.importance}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${variable.poids}%`,
                            backgroundColor: '#201b54'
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

        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <p className="text-sm text-blue-900">
            ℹ️ Les pondérations sont optimisées automatiquement lors du ré-entraînement mensuel
          </p>
        </div>
      </div>

      {/* Traçabilité IA */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6" style={{ color: '#cca026' }} />
          <div>
            <h3 style={{ color: '#201b54' }}>Traçabilité des Prédictions</h3>
            <p className="text-sm text-gray-500">Historique complet des exécutions du modèle</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: '#F4F6F9' }}>
                <th className="text-left py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Date/Heure</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Version Modèle</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Clients Analysés</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Durée</th>
                <th className="text-center py-3 px-4 text-xs text-gray-500 uppercase tracking-wide">Précision</th>
              </tr>
            </thead>
            <tbody>
              {historiquePredictions.map((pred, idx) => (
                <tr
                  key={pred.date}
                  className={`border-b border-gray-100 ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                  }`}
                >
                  <td className="py-3 px-4 text-sm text-gray-700">{pred.date}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                      {pred.version}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center text-sm">{pred.clients.toLocaleString('fr-FR')}</td>
                  <td className="py-3 px-4 text-center text-sm text-gray-600">{pred.duree}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={`text-xs px-2 py-1 rounded ${
                      pred.precision > 90 ? 'bg-green-100 text-green-700' :
                      pred.precision > 85 ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {pred.precision}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Apprentissage Continu */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6" style={{ color: '#201b54' }} />
            <div>
              <h3 style={{ color: '#201b54' }}>Apprentissage Continu</h3>
              <p className="text-sm text-gray-500">Données collectées pour amélioration du modèle</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">Apprentissage actif :</span>
            <button
              onClick={() => setApprentissageActif(!apprentissageActif)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                apprentissageActif ? 'bg-green-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  apprentissageActif ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          {donneesApprentissage.map((donnee, idx) => (
            <div key={donnee.type} className="p-4 border border-gray-200 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm" style={{ color: '#201b54' }}>{donnee.type}</h4>
                <span className={`text-xs px-2 py-1 rounded ${
                  donnee.statut === 'Intégrées' || donnee.statut === 'Validées' ? 'bg-green-100 text-green-700' :
                  donnee.statut === 'Analysés' || donnee.statut === 'Traitées' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {donnee.statut}
                </span>
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-2xl" style={{ color: '#cca026' }}>{donnee.utilisees.toLocaleString('fr-FR')}</span>
                <span className="text-sm text-gray-500">/ {donnee.total.toLocaleString('fr-FR')}</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(donnee.utilisees / donnee.total) * 100}%`,
                    backgroundColor: '#22c55e'
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <p className="text-sm text-green-900 mb-1">
                <strong>Apprentissage actif :</strong> Le modèle s'améliore automatiquement
              </p>
              <p className="text-xs text-gray-600">
                Les résultats de vos actions marketing sont analysés en continu pour affiner les prédictions.
                Prochain ré-entraînement automatique prévu le {prochainEntrainement}.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions Rapides */}
      <div className="grid grid-cols-3 gap-4">
        <button className="p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-[#cca026] transition-colors text-left">
          <div className="flex items-center gap-3 mb-2">
            <Brain className="w-5 h-5" style={{ color: '#201b54' }} />
            <h4 className="text-sm" style={{ color: '#201b54' }}>Forcer Ré-entraînement</h4>
          </div>
          <p className="text-xs text-gray-500">Lancer un nouvel apprentissage immédiatement</p>
        </button>

        <button className="p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-[#cca026] transition-colors text-left">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            <h4 className="text-sm" style={{ color: '#201b54' }}>Audit Modèle</h4>
          </div>
          <p className="text-xs text-gray-500">Générer rapport de conformité IA</p>
        </button>

        <button className="p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-[#cca026] transition-colors text-left">
          <div className="flex items-center gap-3 mb-2">
            <Database className="w-5 h-5" style={{ color: '#cca026' }} />
            <h4 className="text-sm" style={{ color: '#201b54' }}>Export Données</h4>
          </div>
          <p className="text-xs text-gray-500">Exporter les prédictions en CSV</p>
        </button>
      </div>
    </div>
  );
}
