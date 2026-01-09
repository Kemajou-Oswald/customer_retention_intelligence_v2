import React, { createContext, useContext, useState, useEffect } from 'react';

export type AnalysisType = 'globale' | 'churn' | 'dormance';
export type AnalysisStatus = 'idle' | 'running' | 'completed';

export interface AnalysisConfig {
  type: AnalysisType;
  dateDebut: string;
  dateFin: string;
  segments: string[];
  produits: string[];
  villes: string[];
}

export interface RecommendedAction {
  id: string;
  titre: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  type: 'churn' | 'dormance' | 'general';
  segment?: string;
  estimatedImpact: string;
}

export interface AnalysisResult {
  id: string;
  date: Date;
  config: AnalysisConfig;
  status: AnalysisStatus;
  kpis: {
    tauxChurn: number;
    tauxDormance: number;
    clientsRisque: number;
    montantRisque: number;
  };
  recommendations: RecommendedAction[];
}

interface AnalysisContextType {
  currentAnalysis: AnalysisResult | null;
  setCurrentAnalysis: (analysis: AnalysisResult) => void;
  removeRecommendation: (id: string) => void;
  hasValidAnalysis: boolean;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

export function AnalysisProvider({ children }: { children: React.ReactNode }) {
  const [currentAnalysis, setCurrentAnalysisState] = useState<AnalysisResult | null>(() => {
    // Charger depuis localStorage si disponible
    const saved = localStorage.getItem('e3w_current_analysis');
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        date: new Date(parsed.date)
      };
    }
    return null;
  });

  // Sauvegarder dans localStorage à chaque changement
  useEffect(() => {
    if (currentAnalysis) {
      localStorage.setItem('e3w_current_analysis', JSON.stringify(currentAnalysis));
    }
  }, [currentAnalysis]);

  const setCurrentAnalysis = (analysis: AnalysisResult) => {
    setCurrentAnalysisState(analysis);
  };

  const removeRecommendation = (id: string) => {
    if (currentAnalysis) {
      setCurrentAnalysisState({
        ...currentAnalysis,
        recommendations: currentAnalysis.recommendations.filter(r => r.id !== id)
      });
    }
  };

  const hasValidAnalysis = currentAnalysis !== null && currentAnalysis.status === 'completed';

  return (
    <AnalysisContext.Provider value={{
      currentAnalysis,
      setCurrentAnalysis,
      removeRecommendation,
      hasValidAnalysis
    }}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const context = useContext(AnalysisContext);
  if (context === undefined) {
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  }
  return context;
}
