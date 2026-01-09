import { Eye } from 'lucide-react';
import React from 'react';

interface VoirProfilButtonProps {
  onClick: () => void;
  label?: string;
}

// COMPOSANT STANDARDISÉ - Bouton unique pour toute l'application
export function VoirProfilButton({ onClick, label = "Voir profil client" }: VoirProfilButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-medium transition-all shadow-md hover:shadow-lg hover:scale-105"
      style={{ backgroundColor: '#cca026' }}
    >
      <Eye className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );
}

// Version compacte pour les tableaux
export function VoirProfilButtonCompact({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-white text-xs font-medium transition-all shadow-md hover:shadow-lg"
      style={{ backgroundColor: '#cca026' }}
    >
      <Eye className="w-4 h-4" />
      <span>Voir profil</span>
    </button>
  );
}
