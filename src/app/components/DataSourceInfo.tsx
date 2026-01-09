import { Info } from 'lucide-react';
import { useAnalysis } from '../context/AnalysisContext';

export function DataSourceInfo() {
  const { currentAnalysis } = useAnalysis();

  if (!currentAnalysis) {
    return null;
  }

  const formatDate = (date: Date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} à ${hours}:${minutes}`;
  };

  return (
    <div className="bg-blue-50 border-2 border-blue-300 rounded-xl p-4">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 mt-0.5" />
        <div>
          <p className="text-sm mb-1" style={{ color: '#201b54' }}>
            <strong>Source des données affichées</strong>
          </p>
          <p className="text-xs text-gray-700">
            Les informations ci-dessous sont issues de la <strong>dernière analyse E³W</strong> exécutée le{' '}
            <strong>{formatDate(currentAnalysis.date)}</strong>. Ces données ne sont pas calculées en temps réel.
          </p>
        </div>
      </div>
    </div>
  );
}
