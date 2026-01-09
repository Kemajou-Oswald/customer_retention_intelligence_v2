import { AlertTriangle, TrendingDown, Moon, CheckCircle, X } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext';
import { useState } from 'react';

interface RecommendedActionsProps {
  filterType: 'all' | 'churn' | 'dormance';
}

export function RecommendedActions({ filterType }: RecommendedActionsProps) {
  const { currentAnalysis, removeRecommendation } = useAnalysis();
  const [confirmingAction, setConfirmingAction] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  if (!currentAnalysis) {
    return null;
  }

  // Filtrage des recommandations selon le type de page
  const filteredRecommendations = filterType === 'all' 
    ? currentAnalysis.recommendations 
    : currentAnalysis.recommendations.filter(rec => rec.type === filterType);

  if (filteredRecommendations.length === 0) {
    return null;
  }

  const handleApplyAction = (actionId: string, actionTitle: string) => {
    setConfirmingAction(actionId);
  };

  const confirmApply = (actionId: string, actionTitle: string) => {
    // Appliquer l'action
    removeRecommendation(actionId);
    
    // Afficher notification succès
    setSuccessMessage(`Action "${actionTitle}" appliquée avec succès`);
    setShowSuccess(true);
    setConfirmingAction(null);

    // Masquer notification après 3s
    setTimeout(() => {
      setShowSuccess(false);
    }, 3000);
  };

  const getImpactColor = (impact: 'high' | 'medium' | 'low') => {
    switch (impact) {
      case 'high':
        return { bg: 'bg-red-50', border: 'border-red-300', text: 'text-red-700', badge: 'bg-red-100' };
      case 'medium':
        return { bg: 'bg-orange-50', border: 'border-orange-300', text: 'text-orange-700', badge: 'bg-orange-100' };
      case 'low':
        return { bg: 'bg-yellow-50', border: 'border-yellow-300', text: 'text-yellow-700', badge: 'bg-yellow-100' };
    }
  };

  const getTypeIcon = (type: 'churn' | 'dormance' | 'general') => {
    switch (type) {
      case 'churn':
        return <TrendingDown className="w-5 h-5 text-red-600" />;
      case 'dormance':
        return <Moon className="w-5 h-5 text-orange-600" />;
      default:
        return <AlertTriangle className="w-5 h-5" style={{ color: '#201b54' }} />;
    }
  };

  return (
    <>
      <div className="bg-white border-2 rounded-xl p-6" style={{ borderColor: '#cca026' }}>
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl" style={{ backgroundColor: '#cca026' }}>
            <CheckCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 style={{ color: '#201b54' }}>Actions Recommandées E³W</h3>
            <p className="text-sm text-gray-600">
              {filteredRecommendations.length} action{filteredRecommendations.length > 1 ? 's' : ''} à appliquer
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {filteredRecommendations.map((action, idx) => {
            const colors = getImpactColor(action.impact);
            return (
              <div
                key={action.id}
                className={`p-4 border-2 rounded-xl transition-all ${colors.bg} ${colors.border}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white font-bold`}
                          style={{ backgroundColor: '#cca026' }}
                        >
                          {idx + 1}
                        </span>
                        {getTypeIcon(action.type)}
                      </div>
                      <h4 style={{ color: '#201b54' }}>{action.titre}</h4>
                    </div>
                    <p className="text-sm text-gray-700 mb-3">{action.description}</p>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-3 py-1 rounded-full ${colors.badge} ${colors.text}`}>
                        Impact {action.impact === 'high' ? 'Élevé' : action.impact === 'medium' ? 'Moyen' : 'Faible'}
                      </span>
                      {action.segment && (
                        <span className="text-xs px-3 py-1 rounded-full bg-blue-100 text-blue-700">
                          {action.segment}
                        </span>
                      )}
                      <span className="text-xs text-gray-600">
                        {action.estimatedImpact}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleApplyAction(action.id, action.titre)}
                    className="px-5 py-2 rounded-lg text-white font-medium hover:opacity-90 transition-opacity shadow-md"
                    style={{ backgroundColor: '#22c55e' }}
                  >
                    Appliquer
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <p className="text-sm text-blue-900">
            <strong>Note E³W:</strong> Les actions appliquées seront automatiquement retirées de cette liste 
            et tracées dans l'historique.
          </p>
        </div>
      </div>

      {/* Modal de Confirmation */}
      {confirmingAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="p-3 bg-orange-100 rounded-xl">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="mb-2" style={{ color: '#201b54' }}>Confirmation</h3>
                <p className="text-sm text-gray-700">
                  Êtes-vous sûr de vouloir appliquer cette action ?
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Cette action sera tracée dans l'historique et retirée de la liste des recommandations.
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmingAction(null)}
                className="px-5 py-2 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  const action = currentAnalysis.recommendations.find(a => a.id === confirmingAction);
                  if (action) {
                    confirmApply(action.id, action.titre);
                  }
                }}
                className="px-5 py-2 rounded-lg text-white hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#22c55e' }}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification de Succès */}
      {showSuccess && (
        <div className="fixed top-6 right-6 z-50 animate-fade-in">
          <div className="bg-white border-2 border-green-300 rounded-xl shadow-2xl p-4 flex items-start gap-3 max-w-md">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium mb-1" style={{ color: '#201b54' }}>Action appliquée avec succès</p>
              <p className="text-sm text-gray-700">{successMessage}</p>
            </div>
            <button
              onClick={() => setShowSuccess(false)}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}