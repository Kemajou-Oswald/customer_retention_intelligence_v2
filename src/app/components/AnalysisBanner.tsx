import { BarChart3, Calendar, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext';

export function AnalysisBanner() {
  const { currentAnalysis, hasValidAnalysis } = useAnalysis();

  if (!hasValidAnalysis || !currentAnalysis) {
    return (
      <div className="bg-orange-50 border-2 border-orange-300 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-orange-600 mt-0.5" />
          <div>
            <p className="text-sm mb-1" style={{ color: '#201b54' }}>
              <strong>Aucune analyse valide disponible</strong>
            </p>
            <p className="text-xs text-gray-700">
              Veuillez lancer une analyse pour afficher les statistiques et recommandations E³W.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const formatDate = (date: Date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} à ${hours}:${minutes}`;
  };

  const getAnalysisTypeLabel = (type: string) => {
    switch (type) {
      case 'globale':
        return 'Analyse Globale';
      case 'churn':
        return 'Analyse Churn';
      case 'dormance':
        return 'Analyse Dormance';
      default:
        return 'Analyse';
    }
  };

  return (
    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-xl p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="p-2 bg-green-600 rounded-lg">
            <CheckCircle className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm mb-1" style={{ color: '#201b54' }}>
              <strong>Dernière analyse valide E³W</strong>
            </p>
            <div className="flex items-center gap-4 text-xs text-gray-700">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-green-600" />
                <span>{getAnalysisTypeLabel(currentAnalysis.config.type)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-green-600" />
                <span>{formatDate(currentAnalysis.date)}</span>
              </div>
              <span className="text-gray-500">
                Périmètre: {currentAnalysis.config.dateDebut} → {currentAnalysis.config.dateFin}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-2 text-xs">
              <div className="px-3 py-1 bg-white rounded-lg border border-green-200">
                <span className="text-gray-600">Segments: </span>
                <span style={{ color: '#201b54' }}>{currentAnalysis.config.segments.join(', ')}</span>
              </div>
              <div className="px-3 py-1 bg-white rounded-lg border border-green-200">
                <span className="text-gray-600">Villes: </span>
                <span style={{ color: '#201b54' }}>{currentAnalysis.config.villes.join(', ')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* KPIs Quick View */}
        <div className="flex gap-3">
          <div className="text-center px-4 py-2 bg-white rounded-lg border border-green-200">
            <p className="text-xs text-gray-500 mb-1">Churn</p>
            <p className="text-xl text-red-600 font-bold">{currentAnalysis.kpis.tauxChurn.toFixed(1)}%</p>
          </div>
          <div className="text-center px-4 py-2 bg-white rounded-lg border border-green-200">
            <p className="text-xs text-gray-500 mb-1">Dormance</p>
            <p className="text-xl text-orange-600 font-bold">{currentAnalysis.kpis.tauxDormance.toFixed(1)}%</p>
          </div>
          <div className="text-center px-4 py-2 bg-white rounded-lg border border-green-200">
            <p className="text-xs text-gray-500 mb-1">Recommandations</p>
            <p className="text-xl font-bold" style={{ color: '#cca026' }}>
              {currentAnalysis.recommendations.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}