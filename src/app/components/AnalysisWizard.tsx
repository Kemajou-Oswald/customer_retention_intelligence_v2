import { X, TrendingDown, Moon, BarChart3, Calendar, Users, Package, MapPin, CheckCircle, Loader2, Play } from 'lucide-react';
import { useState } from 'react';
import { AnalysisType, AnalysisConfig, AnalysisResult, RecommendedAction, useAnalysis } from '../context/AnalysisContext';

interface AnalysisWizardProps {
  onClose: () => void;
}

export function AnalysisWizard({ onClose }: AnalysisWizardProps) {
  const { setCurrentAnalysis } = useAnalysis();
  const [step, setStep] = useState(1);
  const [analysisType, setAnalysisType] = useState<AnalysisType>('globale');
  const [dateDebut, setDateDebut] = useState('2025-01-01');
  const [dateFin, setDateFin] = useState('2025-12-31');
  const [segments, setSegments] = useState<string[]>(['Salariés', 'Indépendants', 'Entreprises']);
  const [produits, setProduits] = useState<string[]>(['Compte courant', 'Épargne', 'Crédit']);
  const [villes, setVilles] = useState<string[]>(['Douala', 'Yaoundé', 'Bafoussam', 'Garoua']);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  const analysisTypes = [
    {
      id: 'globale' as AnalysisType,
      label: 'Analyse Globale',
      description: 'Analyse complète : Churn + Dormance + Opportunités',
      icon: BarChart3,
      color: '#201b54'
    },
    {
      id: 'churn' as AnalysisType,
      label: 'Analyse Churn',
      description: 'Focus sur le risque de départ client',
      icon: TrendingDown,
      color: '#ef4444'
    },
    {
      id: 'dormance' as AnalysisType,
      label: 'Analyse Dormance',
      description: 'Focus sur l\'inactivité et réactivation',
      icon: Moon,
      color: '#f97316'
    }
  ];

  const toggleSegment = (segment: string) => {
    setSegments(prev => 
      prev.includes(segment) 
        ? prev.filter(s => s !== segment)
        : [...prev, segment]
    );
  };

  const toggleProduit = (produit: string) => {
    setProduits(prev => 
      prev.includes(produit) 
        ? prev.filter(p => p !== produit)
        : [...prev, produit]
    );
  };

  const toggleVille = (ville: string) => {
    setVilles(prev => 
      prev.includes(ville) 
        ? prev.filter(v => v !== ville)
        : [...prev, ville]
    );
  };

  const generateRecommendations = (type: AnalysisType): RecommendedAction[] => {
    const baseRecommendations: RecommendedAction[] = [];

    if (type === 'globale' || type === 'churn') {
      baseRecommendations.push(
        {
          id: 'rec-1',
          titre: 'Réduction frais bancaires - Segment Indépendants',
          description: 'Réduire les frais de 15% pour les indépendants à risque churn élevé (>70%). Impact attendu: -2.3% churn.',
          impact: 'high',
          type: 'churn',
          segment: 'Indépendants',
          estimatedImpact: 'Sauvegarde de 145 clients, 67.5M FCFA CA préservé'
        },
        {
          id: 'rec-2',
          titre: 'Campagne de rétention ciblée Douala',
          description: 'Lancer campagne SMS + appel pour 450 clients à risque à Douala. Coût: 67,500 FCFA.',
          impact: 'high',
          type: 'churn',
          estimatedImpact: 'Taux de réussite estimé 68%, ROI 420%'
        }
      );
    }

    if (type === 'globale' || type === 'dormance') {
      baseRecommendations.push(
        {
          id: 'rec-3',
          titre: 'Réactivation dormants 60-90j - Salariés',
          description: 'Offre cashback 10,000 FCFA pour 1,240 salariés en dormance légère. Budget: 12.4M FCFA.',
          impact: 'high',
          type: 'dormance',
          segment: 'Salariés',
          estimatedImpact: 'Réactivation attendue: 843 clients (68%), CA: 126M FCFA'
        },
        {
          id: 'rec-4',
          titre: 'Amélioration App Mobile',
          description: 'Investir dans l\'amélioration de l\'application mobile (cause #1 dormance: 82/100).',
          impact: 'medium',
          type: 'dormance',
          estimatedImpact: 'Réduction dormance -3.5% sur 6 mois'
        }
      );
    }

    if (type === 'globale') {
      baseRecommendations.push(
        {
          id: 'rec-5',
          titre: 'Programme fidélité Entreprises',
          description: 'Créer un programme de fidélité avec avantages pour les PME (volumes >50M FCFA/mois).',
          impact: 'medium',
          type: 'general',
          estimatedImpact: 'Rétention +12%, cross-sell +8%'
        },
        {
          id: 'rec-6',
          titre: 'Formation équipe service client',
          description: 'Formation intensive service client (cause #2 churn: 28%). Investissement: 15M FCFA.',
          impact: 'medium',
          type: 'churn',
          estimatedImpact: 'Amélioration satisfaction +25%, churn -1.8%'
        }
      );
    }

    return baseRecommendations;
  };

  const handleLaunchAnalysis = async () => {
    setIsRunning(true);
    setProgress(0);

    // Simulation progression
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 300);

    await new Promise(resolve => setTimeout(resolve, 3500));

    const config: AnalysisConfig = {
      type: analysisType,
      dateDebut,
      dateFin,
      segments,
      produits,
      villes
    };

    const result: AnalysisResult = {
      id: `analysis-${Date.now()}`,
      date: new Date(),
      config,
      status: 'completed',
      kpis: {
        tauxChurn: 12.3 + Math.random() * 2,
        tauxDormance: 18.5 + Math.random() * 3,
        clientsRisque: Math.floor(450 + Math.random() * 200),
        montantRisque: (2.3 + Math.random() * 0.8) * 1000000000
      },
      recommendations: generateRecommendations(analysisType)
    };

    setCurrentAnalysis(result);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between" style={{ backgroundColor: '#201b54' }}>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl" style={{ backgroundColor: '#cca026' }}>
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-white text-xl">Wizard d'Analyse E³W</h2>
              <p className="text-white/70 text-sm">Configurez et lancez votre analyse</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="px-6 pt-6">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  step >= s 
                    ? 'text-white shadow-lg' 
                    : 'bg-gray-200 text-gray-500'
                }`}
                style={step >= s ? { backgroundColor: '#cca026' } : {}}
                >
                  {s}
                </div>
                {s < 4 && (
                  <div className={`flex-1 h-1 mx-2 rounded-full ${
                    step > s ? 'bg-[#cca026]' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-gray-600 mb-6">
            <span className={step >= 1 ? 'text-[#cca026] font-medium' : ''}>Type d'analyse</span>
            <span className={step >= 2 ? 'text-[#cca026] font-medium' : ''}>Périmètre</span>
            <span className={step >= 3 ? 'text-[#cca026] font-medium' : ''}>Règles métiers</span>
            <span className={step >= 4 ? 'text-[#cca026] font-medium' : ''}>Lancement</span>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 280px)' }}>
          {/* Step 1: Type d'analyse */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 style={{ color: '#201b54' }}>Choisissez le type d'analyse</h3>
              <div className="grid grid-cols-1 gap-4">
                {analysisTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <div
                      key={type.id}
                      onClick={() => setAnalysisType(type.id)}
                      className={`p-6 border-2 rounded-xl cursor-pointer transition-all ${
                        analysisType === type.id
                          ? 'shadow-xl'
                          : 'border-gray-200 hover:border-gray-300 hover:shadow-lg'
                      }`}
                      style={analysisType === type.id ? { 
                        borderColor: '#cca026',
                        backgroundColor: '#fffbeb'
                      } : {}}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-4 rounded-xl" style={{ backgroundColor: `${type.color}15` }}>
                            <Icon className="w-8 h-8" style={{ color: type.color }} />
                          </div>
                          <div>
                            <h4 className="text-lg mb-1" style={{ color: '#201b54' }}>{type.label}</h4>
                            <p className="text-sm text-gray-600">{type.description}</p>
                          </div>
                        </div>
                        {analysisType === type.id && (
                          <CheckCircle className="w-7 h-7" style={{ color: '#cca026' }} />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Périmètre */}
          {step === 2 && (
            <div className="space-y-6">
              <h3 style={{ color: '#201b54' }}>Définissez le périmètre d'analyse</h3>
              
              {/* Période */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Calendar className="w-5 h-5" style={{ color: '#201b54' }} />
                  <h4 className="text-sm font-medium" style={{ color: '#201b54' }}>Période d'analyse</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-gray-600 mb-2 block">Date de début</label>
                    <input
                      type="date"
                      value={dateDebut}
                      onChange={(e) => setDateDebut(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 mb-2 block">Date de fin</label>
                    <input
                      type="date"
                      value={dateFin}
                      onChange={(e) => setDateFin(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Segments */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-5 h-5" style={{ color: '#201b54' }} />
                  <h4 className="text-sm font-medium" style={{ color: '#201b54' }}>Segments clients</h4>
                </div>
                <div className="flex gap-3">
                  {['Salariés', 'Indépendants', 'Entreprises'].map(seg => (
                    <button
                      key={seg}
                      onClick={() => toggleSegment(seg)}
                      className={`px-4 py-2 rounded-lg transition-all ${
                        segments.includes(seg)
                          ? 'text-white shadow-md'
                          : 'bg-white border border-gray-300 text-gray-600'
                      }`}
                      style={segments.includes(seg) ? { backgroundColor: '#cca026' } : {}}
                    >
                      {seg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Produits */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Package className="w-5 h-5" style={{ color: '#201b54' }} />
                  <h4 className="text-sm font-medium" style={{ color: '#201b54' }}>Produits bancaires</h4>
                </div>
                <div className="flex gap-3 flex-wrap">
                  {['Compte courant', 'Épargne', 'Crédit', 'Carte bancaire', 'Assurance'].map(prod => (
                    <button
                      key={prod}
                      onClick={() => toggleProduit(prod)}
                      className={`px-4 py-2 rounded-lg transition-all text-sm ${
                        produits.includes(prod)
                          ? 'text-white shadow-md'
                          : 'bg-white border border-gray-300 text-gray-600'
                      }`}
                      style={produits.includes(prod) ? { backgroundColor: '#cca026' } : {}}
                    >
                      {prod}
                    </button>
                  ))}
                </div>
              </div>

              {/* Villes */}
              <div className="p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-5 h-5" style={{ color: '#201b54' }} />
                  <h4 className="text-sm font-medium" style={{ color: '#201b54' }}>Villes / Agences</h4>
                </div>
                <div className="flex gap-3 flex-wrap">
                  {['Douala', 'Yaoundé', 'Bafoussam', 'Garoua', 'Bamenda', 'Kribi'].map(ville => (
                    <button
                      key={ville}
                      onClick={() => toggleVille(ville)}
                      className={`px-4 py-2 rounded-lg transition-all text-sm ${
                        villes.includes(ville)
                          ? 'text-white shadow-md'
                          : 'bg-white border border-gray-300 text-gray-600'
                      }`}
                      style={villes.includes(ville) ? { backgroundColor: '#cca026' } : {}}
                    >
                      {ville}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Règles métiers */}
          {step === 3 && (
            <div className="space-y-4">
              <h3 style={{ color: '#201b54' }}>Validation des règles métiers</h3>
              <div className="space-y-3">
                {[
                  { label: 'Score de churn', description: 'Calculé selon 4 facteurs : inactivité (35%), évolution flux (30%), ancienneté (25%), satisfaction (10%)' },
                  { label: 'Score de dormance', description: 'Basé sur nombre de jours sans transaction + évolution des flux + fréquence historique' },
                  { label: 'Seuils de risque', description: 'Risque élevé : >70%, Risque moyen : 40-70%, Risque faible : <40%' },
                  { label: 'Calcul ROI', description: 'ROI = (Gain estimé - Coût campagne) / Coût campagne × 100' },
                  { label: 'Horizon temporel', description: 'Analyses sur 30, 60 ou 90 jours avec extrapolation linéaire' }
                ].map((regle, idx) => (
                  <div key={idx} className="p-4 bg-green-50 border-2 border-green-300 rounded-xl">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium mb-1" style={{ color: '#201b54' }}>{regle.label}</p>
                        <p className="text-xs text-gray-700">{regle.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> Ces règles métiers ont été validées par l'équipe E³W et peuvent être personnalisées 
                  dans les paramètres avancés.
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Lancement */}
          {step === 4 && (
            <div className="space-y-6">
              <h3 style={{ color: '#201b54' }}>Récapitulatif et lancement</h3>
              
              {/* Récap */}
              <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-gray-300 rounded-xl">
                <h4 className="mb-4" style={{ color: '#201b54' }}>Configuration de l'analyse</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <span className="text-sm text-gray-600">Type d'analyse:</span>
                    <span className="font-medium" style={{ color: '#201b54' }}>
                      {analysisTypes.find(t => t.id === analysisType)?.label}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <span className="text-sm text-gray-600">Période:</span>
                    <span className="font-medium" style={{ color: '#201b54' }}>
                      {dateDebut} au {dateFin}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <span className="text-sm text-gray-600">Segments:</span>
                    <span className="font-medium" style={{ color: '#201b54' }}>
                      {segments.join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <span className="text-sm text-gray-600">Produits:</span>
                    <span className="font-medium text-sm" style={{ color: '#201b54' }}>
                      {produits.join(', ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white rounded-lg">
                    <span className="text-sm text-gray-600">Villes:</span>
                    <span className="font-medium text-sm" style={{ color: '#201b54' }}>
                      {villes.join(', ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Lancement */}
              {!isRunning ? (
                <div className="text-center">
                  <button
                    onClick={handleLaunchAnalysis}
                    className="px-12 py-4 rounded-xl text-white text-lg font-medium shadow-2xl hover:scale-105 transition-transform"
                    style={{ backgroundColor: '#22c55e' }}
                  >
                    <div className="flex items-center gap-3">
                      <Play className="w-6 h-6" />
                      <span>LANCER L'ANALYSE</span>
                    </div>
                  </button>
                  <p className="text-sm text-gray-500 mt-3">
                    Durée estimée : 3-5 secondes
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: '#cca026' }} />
                    <p className="text-lg mb-2" style={{ color: '#201b54' }}>Analyse en cours...</p>
                    <p className="text-sm text-gray-600">
                      {progress < 30 ? 'Chargement des données clients...' :
                       progress < 60 ? 'Calcul des scores de risque...' :
                       progress < 90 ? 'Génération des recommandations...' :
                       'Finalisation de l\'analyse...'}
                    </p>
                  </div>
                  <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-300"
                      style={{ 
                        width: `${progress}%`,
                        backgroundColor: '#22c55e'
                      }}
                    />
                  </div>
                  <p className="text-center text-sm text-gray-600">{progress}%</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {!isRunning && (
          <div className="p-6 border-t border-gray-200 flex items-center justify-between">
            <button
              onClick={() => step > 1 ? setStep(step - 1) : onClose()}
              className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {step === 1 ? 'Annuler' : '← Retour'}
            </button>
            {step < 4 && (
              <button
                onClick={() => setStep(step + 1)}
                disabled={
                  (step === 2 && (segments.length === 0 || produits.length === 0 || villes.length === 0))
                }
                className="px-6 py-3 rounded-lg text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#cca026' }}
              >
                Suivant →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
