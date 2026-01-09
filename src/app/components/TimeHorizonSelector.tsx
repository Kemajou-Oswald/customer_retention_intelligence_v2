import { Clock, TrendingUp } from 'lucide-react';
import { useTimeHorizon } from '../context/TimeHorizonContext';

export function TimeHorizonSelector() {
  const { horizon, setHorizon } = useTimeHorizon();

  const options = [
    { value: 30 as const, label: '30 Jours' },
    { value: 60 as const, label: '60 Jours' },
    { value: 90 as const, label: '90 Jours' }
  ];

  return (
    <div className="bg-white border-2 rounded-xl p-4" style={{ borderColor: '#cca026' }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: '#cca026' }}>
            <Clock className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Horizon Temporel Prédictif</p>
            <p className="text-sm" style={{ color: '#201b54' }}>
              Toutes les prédictions sont calculées sur cette période
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {options.map((option) => (
            <button
              key={option.value}
              onClick={() => setHorizon(option.value)}
              className={`px-6 py-3 rounded-lg transition-all ${
                horizon === option.value
                  ? 'text-white shadow-lg'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              style={horizon === option.value ? { backgroundColor: '#cca026' } : {}}
            >
              <div className="flex items-center gap-2">
                {horizon === option.value && <TrendingUp className="w-4 h-4" />}
                <span className="font-medium">{option.label}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
