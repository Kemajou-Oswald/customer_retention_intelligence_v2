import { Zap, Target, Mail, Phone, MessageSquare, CheckCircle, Loader2, TrendingUp, TrendingDown, AlertTriangle, DollarSign, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { formatFCFA, Client } from '../data/clientsData';

interface CampagnesActionsProps {
  clients: Client[];
}

type CibleType = 'dormants90' | 'churnEleve' | 'inactifsPartiels' | 'custom';
type ActionType = 'sms' | 'email' | 'call' | 'visit';
type ButtonState = 'idle' | 'loading' | 'success';

// Nouvelle interface pour les critères personnalisés
interface CustomCriteria {
  segment?: 'Salariés' | 'Indépendants' | 'Entreprises' | 'Tous';
  seuilChurn?: number;
  seuilDormance?: number;
  derniereTransactionMin?: number;
  encoursCreditMin?: number;
  ville?: string;
}

export function CampagnesActions({ clients }: CampagnesActionsProps) {
  const [step, setStep] = useState(1);
  const [cibleSelected, setCibleSelected] = useState<CibleType | null>(null);
  const [actionSelected, setActionSelected] = useState<ActionType | null>(null);
  const [ville, setVille] = useState<string>('Tout');
  const [buttonState, setButtonState] = useState<ButtonState>('idle');
  const [campaignResult, setCampaignResult] = useState<{
    sent: number;
    estimated: number;
    revenue: number;
    impactChurn: number;
    impactDormance: number;
  } | null>(null);

  // NOUVEAU : État pour personnalisation
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customCriteria, setCustomCriteria] = useState<CustomCriteria>({
    segment: 'Tous',
    seuilChurn: 70,
    seuilDormance: 70,
    derniereTransactionMin: 60,
    encoursCreditMin: 0,
    ville: 'Tout'
  });

  // KPIs Avant Campagne
  const [kpisAvant] = useState({
    churn: ((clients.filter(c => c.scoreChurn > 70).length / clients.length) * 100).toFixed(1),
    dormance: ((clients.filter(c => c.scoreDormance > 70).length / clients.length) * 100).toFixed(1)
  });

  // Définition des cibles
  const cibles = [
    {
      id: 'dormants90' as CibleType,
      label: 'Dormants > 90 jours',
      description: 'Clients sans transaction depuis 3 mois',
      count: clients.filter(c => c.derniereTransactionJours > 90).length,
      icon: Moon,
      color: 'orange'
    },
    {
      id: 'churnEleve' as CibleType,
      label: 'Churn Élevé (> 70%)',
      description: 'Risque de départ imminent',
      count: clients.filter(c => c.scoreChurn > 70).length,
      icon: AlertTriangle,
      color: 'red'
    },
    {
      id: 'inactifsPartiels' as CibleType,
      label: 'Inactifs Partiels',
      description: 'Baisse d\'activité > 30%',
      count: clients.filter(c => c.fluxEntrantsEvolutionPct < -30).length,
      icon: TrendingDown,
      color: 'yellow'
    },
    {
      id: 'custom' as CibleType,
      label: 'Cible Personnalisée',
      description: 'Définir vos critères',
      count: 0,
      icon: Target,
      color: 'blue'
    }
  ];

  // Définition des actions
  const actions = [
    {
      id: 'sms' as ActionType,
      label: 'SMS Bonus',
      description: 'Message avec code promo',
      cost: 25,
      icon: MessageSquare,
      tauxSucces: 57,
      message: 'Revenez et gagnez 10 000 FCFA ! Code: RETOUR2025'
    },
    {
      id: 'email' as ActionType,
      label: 'Email Personnalisé',
      description: 'Email avec offre ciblée',
      cost: 10,
      icon: Mail,
      tauxSucces: 46,
      message: 'Offre exclusive pour vous: Frais réduits + Avantages'
    },
    {
      id: 'call' as ActionType,
      label: 'Appel Téléphonique',
      description: 'Contact direct conseiller',
      cost: 150,
      icon: Phone,
      tauxSucces: 72,
      message: 'Appel personnalisé du chargé de clientèle'
    },
    {
      id: 'visit' as ActionType,
      label: 'Visite Terrain',
      description: 'Rendez-vous physique',
      cost: 500,
      icon: Target,
      tauxSucces: 87,
      message: 'Visite du conseiller à domicile/bureau'
    }
  ];

  const villes = ['Tout', 'Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Bamenda'];

  // Calcul de la cible finale
  const getCibleCount = () => {
    if (!cibleSelected) return 0;
    
    let filteredClients = clients;
    
    switch (cibleSelected) {
      case 'dormants90':
        filteredClients = clients.filter(c => c.derniereTransactionJours > 90);
        break;
      case 'churnEleve':
        filteredClients = clients.filter(c => c.scoreChurn > 70);
        break;
      case 'inactifsPartiels':
        filteredClients = clients.filter(c => c.fluxEntrantsEvolutionPct < -30);
        break;
      case 'custom':
        filteredClients = clients.filter(c => {
          return (customCriteria.segment === 'Tous' || c.segment === customCriteria.segment) &&
                 (customCriteria.seuilChurn === undefined || c.scoreChurn > customCriteria.seuilChurn) &&
                 (customCriteria.seuilDormance === undefined || c.scoreDormance > customCriteria.seuilDormance) &&
                 (customCriteria.derniereTransactionMin === undefined || c.derniereTransactionJours > customCriteria.derniereTransactionMin) &&
                 (customCriteria.encoursCreditMin === undefined || c.encoursCreditFCFA > customCriteria.encoursCreditMin) &&
                 (customCriteria.ville === 'Tout' || c.agence.includes(customCriteria.ville));
        });
        break;
    }

    if (ville !== 'Tout') {
      filteredClients = filteredClients.filter(c => c.agence.includes(ville));
    }

    return filteredClients.length;
  };

  const handleLaunchCampaign = async () => {
    setButtonState('loading');

    // Simulation de l'envoi
    await new Promise(resolve => setTimeout(resolve, 3000));

    const targetCount = getCibleCount();
    const action = actions.find(a => a.id === actionSelected);
    const estimatedSuccess = Math.floor(targetCount * (action?.tauxSucces || 50) / 100);
    const estimatedRevenue = estimatedSuccess * 450000;

    // Calcul impact sur KPIs
    const impactChurn = cibleSelected === 'churnEleve' 
      ? -(estimatedSuccess / clients.length * 100)
      : cibleSelected === 'inactifsPartiels'
      ? -(estimatedSuccess / clients.length * 100 * 0.5)
      : -(estimatedSuccess / clients.length * 100 * 0.3);

    const impactDormance = cibleSelected === 'dormants90'
      ? -(estimatedSuccess / clients.length * 100)
      : cibleSelected === 'inactifsPartiels'
      ? -(estimatedSuccess / clients.length * 100 * 0.7)
      : -(estimatedSuccess / clients.length * 100 * 0.2);

    setCampaignResult({
      sent: targetCount,
      estimated: estimatedSuccess,
      revenue: estimatedRevenue,
      impactChurn,
      impactDormance
    });

    setButtonState('success');
  };

  const resetWizard = () => {
    setStep(1);
    setCibleSelected(null);
    setActionSelected(null);
    setVille('Tout');
    setButtonState('idle');
    setCampaignResult(null);
    setShowCustomModal(false);
    setCustomCriteria({
      segment: 'Tous',
      seuilChurn: 70,
      seuilDormance: 70,
      derniereTransactionMin: 60,
      encoursCreditMin: 0,
      ville: 'Tout'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Zap className="w-8 h-8" style={{ color: '#cca026' }} />
          <h1 style={{ color: '#201b54' }}>Campagnes & Actions E³W - Wizard de Lancement</h1>
        </div>
        <p className="text-gray-500">
          Créez et lancez des campagnes ciblées en 3 étapes avec suivi d'impact
        </p>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border-2 rounded-xl p-6" style={{ borderColor: '#cca026' }}>
        <div className="flex items-center justify-between mb-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                step >= s 
                  ? 'text-white shadow-lg' 
                  : 'bg-gray-200 text-gray-500'
              }`}
              style={step >= s ? { backgroundColor: '#cca026' } : {}}
              >
                <span className="text-lg font-bold">{s}</span>
              </div>
              {s < 3 && (
                <div className={`w-32 h-2 mx-3 rounded-full ${
                  step > s ? 'bg-[#cca026]' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-sm">
          <span className={step >= 1 ? 'text-[#cca026] font-medium' : 'text-gray-500'}>Choisir la cible</span>
          <span className={step >= 2 ? 'text-[#cca026] font-medium' : 'text-gray-500'}>Choisir l'action</span>
          <span className={step >= 3 ? 'text-[#cca026] font-medium' : 'text-gray-500'}>Lancer & Résultats</span>
        </div>
      </div>

      {/* Step 1: Choisir la Cible */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="flex items-center gap-2" style={{ color: '#201b54' }}>
            <Target className="w-6 h-6" />
            Étape 1 - Choisir la Cible
          </h2>

          <div className="grid grid-cols-2 gap-4">
            {cibles.map((cible) => {
              const IconComponent = cible.icon;
              return (
                <div
                  key={cible.id}
                  onClick={() => setCibleSelected(cible.id)}
                  className={`p-6 border-2 rounded-xl cursor-pointer transition-all ${
                    cibleSelected === cible.id
                      ? 'shadow-xl'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-lg'
                  }`}
                  style={cibleSelected === cible.id ? { 
                    borderColor: '#cca026',
                    backgroundColor: '#fffbeb'
                  } : {}}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-xl ${
                        cible.color === 'red' ? 'bg-red-100' :
                        cible.color === 'orange' ? 'bg-orange-100' :
                        cible.color === 'yellow' ? 'bg-yellow-100' :
                        'bg-blue-100'
                      }`}>
                        <IconComponent className={`w-6 h-6 ${
                          cible.color === 'red' ? 'text-red-600' :
                          cible.color === 'orange' ? 'text-orange-600' :
                          cible.color === 'yellow' ? 'text-yellow-600' :
                          'text-blue-600'
                        }`} />
                      </div>
                      <div>
                        <h3 style={{ color: '#201b54' }}>{cible.label}</h3>
                        <p className="text-sm text-gray-600">{cible.description}</p>
                      </div>
                    </div>
                    {cibleSelected === cible.id && (
                      <CheckCircle className="w-7 h-7" style={{ color: '#cca026' }} />
                    )}
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-500">Clients concernés:</span>
                    <span className={`text-2xl font-bold ${
                      cible.color === 'red' ? 'text-red-600' :
                      cible.color === 'orange' ? 'text-orange-600' :
                      cible.color === 'yellow' ? 'text-yellow-600' :
                      'text-blue-600'
                    }`}>
                      {cible.count > 0 ? cible.count.toLocaleString('fr-FR') : 'À définir'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Filtre Ville */}
          {cibleSelected && cibleSelected !== 'custom' && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-6">
              <h3 className="mb-4" style={{ color: '#201b54' }}>Filtrer par ville (optionnel)</h3>
              <div className="flex gap-2">
                {villes.map((v) => (
                  <button
                    key={v}
                    onClick={() => setVille(v)}
                    className={`px-5 py-3 rounded-lg transition-all font-medium ${
                      ville === v
                        ? 'text-white shadow-lg'
                        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                    }`}
                    style={ville === v ? { backgroundColor: '#201b54' } : {}}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <div className="mt-4 p-4 bg-white rounded-lg shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Cible finale:</span>
                  <span className="text-2xl font-bold" style={{ color: '#cca026' }}>
                    {getCibleCount().toLocaleString('fr-FR')} clients
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Personnalisation */}
          {cibleSelected === 'custom' && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl p-6">
              <h3 className="mb-4" style={{ color: '#201b54' }}>Définir vos critères personnalisés</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">Segment:</label>
                  <select
                    value={customCriteria.segment}
                    onChange={(e) => setCustomCriteria({ ...customCriteria, segment: e.target.value as 'Salariés' | 'Indépendants' | 'Entreprises' | 'Tous' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="Tous">Tous</option>
                    <option value="Salariés">Salariés</option>
                    <option value="Indépendants">Indépendants</option>
                    <option value="Entreprises">Entreprises</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">Seuil Churn (%):</label>
                  <input
                    type="number"
                    value={customCriteria.seuilChurn}
                    onChange={(e) => setCustomCriteria({ ...customCriteria, seuilChurn: e.target.value ? parseInt(e.target.value) : undefined })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">Seuil Dormance (%):</label>
                  <input
                    type="number"
                    value={customCriteria.seuilDormance}
                    onChange={(e) => setCustomCriteria({ ...customCriteria, seuilDormance: e.target.value ? parseInt(e.target.value) : undefined })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">Dernière Transaction (jours):</label>
                  <input
                    type="number"
                    value={customCriteria.derniereTransactionMin}
                    onChange={(e) => setCustomCriteria({ ...customCriteria, derniereTransactionMin: e.target.value ? parseInt(e.target.value) : undefined })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">Encours de Crédit (FCFA):</label>
                  <input
                    type="number"
                    value={customCriteria.encoursCreditMin}
                    onChange={(e) => setCustomCriteria({ ...customCriteria, encoursCreditMin: e.target.value ? parseInt(e.target.value) : undefined })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm text-gray-600">Ville:</label>
                  <select
                    value={customCriteria.ville}
                    onChange={(e) => setCustomCriteria({ ...customCriteria, ville: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="Tout">Tout</option>
                    {villes.filter(v => v !== 'Tout').map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-4 p-4 bg-white rounded-lg shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Cible finale:</span>
                  <span className="text-2xl font-bold" style={{ color: '#cca026' }}>
                    {getCibleCount().toLocaleString('fr-FR')} clients
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end">
            <button
              onClick={() => setStep(2)}
              disabled={!cibleSelected}
              className="px-8 py-3 rounded-lg text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              style={{ backgroundColor: '#cca026' }}
            >
              Suivant →
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Choisir l'Action */}
      {step === 2 && (
        <div className="space-y-4">
          <h2 className="flex items-center gap-2" style={{ color: '#201b54' }}>
            <Zap className="w-6 h-6" />
            Étape 2 - Choisir l'Action Marketing
          </h2>

          <div className="grid grid-cols-2 gap-4">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <div
                  key={action.id}
                  onClick={() => setActionSelected(action.id)}
                  className={`p-6 border-2 rounded-xl cursor-pointer transition-all ${
                    actionSelected === action.id
                      ? 'shadow-xl'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-lg'
                  }`}
                  style={actionSelected === action.id ? { 
                    borderColor: '#cca026',
                    backgroundColor: '#fffbeb'
                  } : {}}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-blue-100 rounded-xl">
                        <Icon className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 style={{ color: '#201b54' }}>{action.label}</h3>
                        <p className="text-sm text-gray-600">{action.description}</p>
                      </div>
                    </div>
                    {actionSelected === action.id && (
                      <CheckCircle className="w-7 h-7" style={{ color: '#cca026' }} />
                    )}
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                      <span className="text-gray-500">Coût unitaire:</span>
                      <span style={{ color: '#201b54' }} className="font-medium">
                        {action.cost.toLocaleString('fr-FR')} FCFA
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 bg-green-50 rounded text-sm">
                      <span className="text-gray-500">Taux de succès:</span>
                      <span className="text-green-600 font-bold">{action.tauxSucces}%</span>
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
                    <p className="text-xs text-gray-700 italic">&ldquo;{action.message}&rdquo;</p>
                  </div>
                </div>
              );
            })}
          </div>

          {actionSelected && (
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-6">
              <h3 className="mb-4" style={{ color: '#201b54' }}>Estimation Budget & Retour</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-200">
                  <p className="text-sm text-gray-600 mb-2">Coût total</p>
                  <p className="text-2xl" style={{ color: '#201b54' }}>
                    {formatFCFA(getCibleCount() * (actions.find(a => a.id === actionSelected)?.cost || 0))}
                  </p>
                </div>
                <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-200">
                  <p className="text-sm text-gray-600 mb-2">Retour estimé</p>
                  <p className="text-2xl text-green-600 font-bold">
                    {Math.floor(getCibleCount() * (actions.find(a => a.id === actionSelected)?.tauxSucces || 0) / 100).toLocaleString('fr-FR')} clients
                  </p>
                </div>
                <div className="p-4 bg-white rounded-xl shadow-sm border border-gray-200">
                  <p className="text-sm text-gray-600 mb-2">CA généré</p>
                  <p className="text-2xl text-green-600 font-bold">
                    {formatFCFA(Math.floor(getCibleCount() * (actions.find(a => a.id === actionSelected)?.tauxSucces || 0) / 100) * 450000)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="px-8 py-3 rounded-lg border-2 border-gray-300 hover:bg-gray-50 transition-colors"
            >
              ← Retour
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!actionSelected}
              className="px-8 py-3 rounded-lg text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
              style={{ backgroundColor: '#cca026' }}
            >
              Suivant →
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Lancer */}
      {step === 3 && (
        <div className="space-y-4">
          <h2 className="flex items-center gap-2" style={{ color: '#201b54' }}>
            <Zap className="w-6 h-6" />
            Étape 3 - Confirmation & Lancement
          </h2>

          <div className="bg-white border-2 border-gray-200 rounded-xl p-6">
            <h3 className="mb-4" style={{ color: '#201b54' }}>Récapitulatif de la Campagne</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">Cible:</span>
                <span className="font-medium" style={{ color: '#201b54' }}>
                  {cibles.find(c => c.id === cibleSelected)?.label} ({ville})
                </span>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">Action:</span>
                <span className="font-medium" style={{ color: '#201b54' }}>
                  {actions.find(a => a.id === actionSelected)?.label}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                <span className="text-sm text-gray-600">Nombre de clients:</span>
                <span className="text-3xl font-bold" style={{ color: '#cca026' }}>
                  {getCibleCount().toLocaleString('fr-FR')}
                </span>
              </div>
            </div>
          </div>

          {/* Bouton Interactif avec États */}
          <div className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border-2 rounded-xl p-8" style={{ borderColor: '#cca026' }}>
            <div className="text-center">
              <h3 className="mb-6 text-xl" style={{ color: '#201b54' }}>
                Prêt à lancer la campagne ?
              </h3>
              
              <button
                onClick={handleLaunchCampaign}
                disabled={buttonState !== 'idle'}
                className={`px-16 py-5 rounded-xl text-white text-lg font-medium transition-all transform ${
                  buttonState === 'idle' ? 'hover:scale-105 shadow-2xl' : ''
                } ${
                  buttonState === 'loading' ? 'cursor-wait' : ''
                } ${
                  buttonState === 'success' ? 'cursor-default' : ''
                } disabled:transform-none`}
                style={{ 
                  backgroundColor: buttonState === 'success' ? '#22c55e' : 
                                 buttonState === 'loading' ? '#f97316' : '#cca026'
                }}
              >
                <div className="flex items-center gap-4">
                  {buttonState === 'idle' && (
                    <>
                      <Zap className="w-7 h-7" />
                      <span>LANCER LA CAMPAGNE</span>
                    </>
                  )}
                  {buttonState === 'loading' && (
                    <>
                      <Loader2 className="w-7 h-7 animate-spin" />
                      <span>Traitement en cours...</span>
                    </>
                  )}
                  {buttonState === 'success' && (
                    <>
                      <CheckCircle className="w-7 h-7" />
                      <span>CAMPAGNE LANCÉE !</span>
                    </>
                  )}
                </div>
              </button>

              {/* Barre de progression */}
              {buttonState === 'loading' && (
                <div className="mt-6">
                  <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full animate-progress" style={{ width: '100%' }} />
                  </div>
                  <p className="text-sm text-gray-600 mt-3">
                    Envoi de {getCibleCount().toLocaleString('fr-FR')} {actions.find(a => a.id === actionSelected)?.label.toLowerCase()}...
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Résultat de la campagne avec IMPACT */}
          {campaignResult && buttonState === 'success' && (
            <div className="bg-white border-2 border-green-300 rounded-xl p-6 shadow-xl">
              <div className="flex items-center gap-3 mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
                <h3 className="text-xl text-green-900">Campagne Lancée avec Succès !</h3>
              </div>

              {/* Résultats Campagne */}
              <div className="grid grid-cols-3 gap-6 mb-6">
                <div className="p-5 bg-gradient-to-br from-blue-50 to-blue-100 border-2 border-blue-300 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare className="w-6 h-6 text-blue-600" />
                    <p className="text-sm text-blue-600 uppercase tracking-wide">Messages Envoyés</p>
                  </div>
                  <p className="text-4xl text-blue-700 font-bold">{campaignResult.sent.toLocaleString('fr-FR')}</p>
                </div>

                <div className="p-5 bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-300 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                    <p className="text-sm text-green-600 uppercase tracking-wide">Retour Prévu</p>
                  </div>
                  <p className="text-4xl text-green-700 font-bold">{campaignResult.estimated.toLocaleString('fr-FR')} <span className="text-xl">clients</span></p>
                </div>

                <div className="p-5 bg-gradient-to-br from-purple-50 to-purple-100 border-2 border-purple-300 rounded-xl">
                  <div className="flex items-center gap-2 mb-3">
                    <DollarSign className="w-6 h-6 text-purple-600" />
                    <p className="text-sm text-purple-600 uppercase tracking-wide">CA Estimé</p>
                  </div>
                  <p className="text-3xl text-purple-700 font-bold">{formatFCFA(campaignResult.revenue)}</p>
                </div>
              </div>

              {/* IMPACT SUR KPIS */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-2 border-gray-300 rounded-xl p-6">
                <h4 className="mb-4 text-lg" style={{ color: '#201b54' }}>Impact sur les KPIs E³W</h4>
                <div className="grid grid-cols-2 gap-6">
                  {/* Impact Churn */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-gray-600">Taux de Churn</p>
                      <TrendingDown className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex items-baseline gap-3 mb-2">
                      <div>
                        <p className="text-xs text-gray-500">Avant</p>
                        <p className="text-3xl text-red-600">{kpisAvant.churn}%</p>
                      </div>
                      <span className="text-2xl text-gray-400">→</span>
                      <div>
                        <p className="text-xs text-gray-500">Après</p>
                        <p className="text-3xl text-green-600 font-bold">
                          {(Number(kpisAvant.churn) + campaignResult.impactChurn).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-green-700">
                      <strong>{campaignResult.impactChurn.toFixed(2)}%</strong> de réduction attendue
                    </p>
                  </div>

                  {/* Impact Dormance */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm text-gray-600">Taux de Dormance</p>
                      <TrendingDown className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex items-baseline gap-3 mb-2">
                      <div>
                        <p className="text-xs text-gray-500">Avant</p>
                        <p className="text-3xl text-orange-600">{kpisAvant.dormance}%</p>
                      </div>
                      <span className="text-2xl text-gray-400">→</span>
                      <div>
                        <p className="text-xs text-gray-500">Après</p>
                        <p className="text-3xl text-green-600 font-bold">
                          {(Number(kpisAvant.dormance) + campaignResult.impactDormance).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-green-700">
                      <strong>{campaignResult.impactDormance.toFixed(2)}%</strong> de réduction attendue
                    </p>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <p className="text-sm text-blue-900">
                    <strong>Note E³W:</strong> Ces prévisions sont basées sur les campagnes historiques. 
                    Un suivi post-campagne sera disponible dans l'onglet Historique dans 30 jours.
                  </p>
                </div>
              </div>

              <div className="flex justify-center mt-6">
                <button
                  onClick={resetWizard}
                  className="px-8 py-3 rounded-lg text-white hover:opacity-90 transition-opacity shadow-lg"
                  style={{ backgroundColor: '#cca026' }}
                >
                  Créer une Nouvelle Campagne
                </button>
              </div>
            </div>
          )}

          {buttonState === 'idle' && (
            <div className="flex justify-start">
              <button
                onClick={() => setStep(2)}
                className="px-8 py-3 rounded-lg border-2 border-gray-300 hover:bg-gray-50 transition-colors"
              >
                ← Retour
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { Moon } from 'lucide-react';

// CSS pour l'animation de la barre de progression
const style = document.createElement('style');
style.textContent = `
  @keyframes progress {
    0% { width: 0%; }
    100% { width: 100%; }
  }
  .animate-progress {
    animation: progress 3s ease-in-out;
  }
`;
document.head.appendChild(style);